import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateThreadDto, UpdateThreadDto } from './dto/thread.dto';

@Injectable()
export class ThreadsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createThreadDto: CreateThreadDto) {
    return this.prisma.thread.create({
      data: {
        userId,
        title: createThreadDto.title,
        description: createThreadDto.description,
      },
      include: {
        messages: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { messages: true, sources: true },
        },
      },
    });
  }

  async findAllByUser(userId: string, limit: number = 50, offset: number = 0) {
    const [threads, total] = await Promise.all([
      this.prisma.thread.findMany({
        where: { userId },
        take: limit,
        skip: offset,
        orderBy: { updatedAt: 'desc' },
        include: {
          messages: {
            take: 1,
            orderBy: { createdAt: 'desc' },
          },
          _count: {
            select: { messages: true, sources: true },
          },
        },
      }),
      this.prisma.thread.count({ where: { userId } }),
    ]);

    return {
      threads,
      total,
      limit,
      offset,
    };
  }

  async findOne(id: string, userId: string) {
    const thread = await this.prisma.thread.findUnique({
      where: { id },
      include: {
        messages: {
          take: 100,
          orderBy: { createdAt: 'asc' },
        },
        sources: {
          orderBy: { createdAt: 'desc' },
        },
        reports: {
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { messages: true, sources: true },
        },
      },
    });

    if (!thread) {
      throw new NotFoundException(`Thread with ID ${id} not found`);
    }

    if (thread.userId !== userId) {
      throw new ForbiddenException('Access denied to this thread');
    }

    return thread;
  }

  async update(id: string, userId: string, updateThreadDto: UpdateThreadDto) {
    // Verify ownership
    await this.findOne(id, userId);

    return this.prisma.thread.update({
      where: { id },
      data: {
        title: updateThreadDto.title,
        description: updateThreadDto.description,
      },
    });
  }

  async remove(id: string, userId: string) {
    // Verify ownership
    await this.findOne(id, userId);

    return this.prisma.thread.delete({
      where: { id },
    });
  }

  async getMessages(
    threadId: string,
    userId: string,
    limit: number = 100,
    offset: number = 0,
  ) {
    // Verify ownership
    await this.findOne(threadId, userId);

    const [messages, total] = await Promise.all([
      this.prisma.message.findMany({
        where: { threadId },
        take: limit,
        skip: offset,
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.message.count({ where: { threadId } }),
    ]);

    return {
      messages,
      total,
      limit,
      offset,
    };
  }

  async getSources(threadId: string, userId: string) {
    // Verify ownership
    await this.findOne(threadId, userId);

    return this.prisma.source.findMany({
      where: { threadId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async verifyThreadOwnership(threadId: string, userId: string): Promise<boolean> {
    const thread = await this.prisma.thread.findUnique({
      where: { id: threadId },
      select: { userId: true },
    });

    return thread && thread.userId === userId;
  }
}
