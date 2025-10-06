import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { ThreadsService } from '../threads/threads.service';
import { CreateSourceDto } from './dto/source.dto';

@Injectable()
export class SourcesService {
  constructor(
    private prisma: PrismaService,
    private threadsService: ThreadsService,
  ) {}

  async create(createSourceDto: CreateSourceDto, userId: string) {
    // Verify thread ownership
    const hasAccess = await this.threadsService.verifyThreadOwnership(
      createSourceDto.threadId,
      userId,
    );
    if (!hasAccess) {
      throw new ForbiddenException('Access denied to this thread');
    }

    // Use upsert to handle duplicates
    return this.prisma.source.upsert({
      where: {
        threadId_url: {
          threadId: createSourceDto.threadId,
          url: createSourceDto.url,
        },
      },
      update: {
        title: createSourceDto.title,
        description: createSourceDto.description,
        snippet: createSourceDto.snippet,
        content: createSourceDto.content,
        metadata: createSourceDto.metadata || {},
      },
      create: {
        threadId: createSourceDto.threadId,
        url: createSourceDto.url,
        title: createSourceDto.title,
        description: createSourceDto.description,
        snippet: createSourceDto.snippet,
        content: createSourceDto.content,
        metadata: createSourceDto.metadata || {},
      },
    });
  }

  async findByThread(threadId: string, userId: string) {
    // Verify thread ownership
    const hasAccess = await this.threadsService.verifyThreadOwnership(threadId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('Access denied to this thread');
    }

    return this.prisma.source.findMany({
      where: { threadId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findDeduplicatedByThread(threadId: string, userId: string) {
    // Verify thread ownership
    const hasAccess = await this.threadsService.verifyThreadOwnership(threadId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('Access denied to this thread');
    }

    const sources = await this.prisma.source.findMany({
      where: { threadId },
      orderBy: { createdAt: 'desc' },
    });

    // Deduplicate by URL and domain
    const deduplicatedMap = new Map<string, any>();
    const domainCounts = new Map<string, number>();

    for (const source of sources) {
      const url = this.normalizeUrl(source.url);
      const domain = this.extractDomain(source.url);

      // Track domain frequency
      domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);

      // Only keep first occurrence of each URL
      if (!deduplicatedMap.has(url)) {
        deduplicatedMap.set(url, {
          ...source,
          domain,
          domainCount: 0, // Will be updated below
        });
      }
    }

    // Update domain counts
    const deduplicated = Array.from(deduplicatedMap.values()).map((source) => ({
      ...source,
      domainCount: domainCounts.get(source.domain) || 0,
    }));

    return {
      sources: deduplicated,
      totalSources: sources.length,
      uniqueSources: deduplicated.length,
      duplicatesRemoved: sources.length - deduplicated.length,
    };
  }

  async findOne(id: string, userId: string) {
    const source = await this.prisma.source.findUnique({
      where: { id },
      include: {
        thread: {
          select: { userId: true },
        },
      },
    });

    if (!source) {
      throw new NotFoundException(`Source with ID ${id} not found`);
    }

    if (source.thread.userId !== userId) {
      throw new ForbiddenException('Access denied to this source');
    }

    return source;
  }

  async remove(id: string, userId: string) {
    // Verify ownership
    await this.findOne(id, userId);

    return this.prisma.source.delete({
      where: { id },
    });
  }

  private normalizeUrl(url: string): string {
    try {
      const parsed = new URL(url);
      // Remove www, trailing slashes, and common tracking parameters
      let normalized = parsed.hostname.replace(/^www\./, '') + parsed.pathname;
      normalized = normalized.replace(/\/$/, '');
      return normalized.toLowerCase();
    } catch (e) {
      return url.toLowerCase();
    }
  }

  private extractDomain(url: string): string {
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./, '');
    } catch (e) {
      return 'unknown';
    }
  }
}
