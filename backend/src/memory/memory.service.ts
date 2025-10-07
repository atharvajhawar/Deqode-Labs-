import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { RedisService } from '../common/redis/redis.service';
import { CreateMemoryDto, SearchMemoryDto } from './dto/memory.dto';
import { MemoryType } from '@prisma/client';

@Injectable()
export class MemoryService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async create(userId: string, createMemoryDto: CreateMemoryDto) {
    const memory = await this.prisma.memory.create({
      data: {
        userId,
        threadId: createMemoryDto.threadId,
        type: createMemoryDto.type,
        content: createMemoryDto.content,
        metadata: createMemoryDto.metadata || {},
      },
    });

    // Cache in Redis for short-term memory
    if (createMemoryDto.type === MemoryType.WORKING) {
      const key = `memory:working:${userId}:${createMemoryDto.threadId || 'global'}`;
      await this.redis.getClient().zAdd(key, { score: Date.now(), value: JSON.stringify(memory) });
      await this.redis.getClient().expire(key, 3600); // 1 hour expiry
    }

    return memory;
  }

  async findAll(userId: string, type?: string, threadId?: string) {
    const where: any = { userId };

    if (type) {
      where.type = type as MemoryType;
    }

    if (threadId) {
      where.threadId = threadId;
    }

    return this.prisma.memory.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async findOne(id: string, userId: string) {
    const memory = await this.prisma.memory.findUnique({
      where: { id },
    });

    if (!memory) {
      throw new NotFoundException(`Memory with ID ${id} not found`);
    }

    if (memory.userId !== userId) {
      throw new ForbiddenException('Access denied to this memory');
    }

    return memory;
  }

  async search(userId: string, searchMemoryDto: SearchMemoryDto) {
    // Simple text search for now
    // In production, this would use vector similarity search
    const memories = await this.prisma.memory.findMany({
      where: {
        userId,
        ...(searchMemoryDto.type && { type: searchMemoryDto.type }),
        ...(searchMemoryDto.threadId && { threadId: searchMemoryDto.threadId }),
        content: {
          contains: searchMemoryDto.query,
          mode: 'insensitive',
        },
      },
      orderBy: { createdAt: 'desc' },
      take: searchMemoryDto.limit || 10,
    });

    return {
      memories,
      total: memories.length,
      query: searchMemoryDto.query,
    };
  }

  async remove(id: string, userId: string) {
    // Verify ownership
    await this.findOne(id, userId);

    return this.prisma.memory.delete({
      where: { id },
    });
  }

  async getWorkingMemory(userId: string, threadId?: string) {
    const key = `memory:working:${userId}:${threadId || 'global'}`;
    const memories = await this.redis.getClient().zRange(key, 0, -1);

    return memories.map((m: string) => JSON.parse(m));
  }

  async storeWorkingMemory(
    userId: string,
    threadId: string | null,
    content: string,
    metadata?: Record<string, any>,
  ) {
    return this.create(userId, {
      threadId,
      type: MemoryType.WORKING,
      content,
      metadata,
    });
  }

  async getRelevantMemories(
    userId: string,
    query: string,
    threadId?: string,
    limit: number = 5,
  ) {
    // Get episodic and semantic memories
    const memories = await this.prisma.memory.findMany({
      where: {
        userId,
        ...(threadId && { threadId }),
        type: {
          in: [MemoryType.EPISODIC, MemoryType.SEMANTIC],
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit * 2, // Get more to filter
    });

    // Simple keyword matching for relevance
    // In production, use vector similarity
    const scored = memories.map((memory) => {
      const queryWords = query.toLowerCase().split(/\s+/);
      const contentWords = memory.content.toLowerCase();
      const matches = queryWords.filter((word) => contentWords.includes(word)).length;
      return {
        memory,
        score: matches / queryWords.length,
      };
    });

    // Sort by score and return top results
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((item) => item.memory);
  }
}
