import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { Observable, Subject } from 'rxjs';
import { MessageEvent } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { RedisService } from '../common/redis/redis.service';
import { ThreadsService } from '../threads/threads.service';
import { CreateMessageDto } from './dto/message.dto';
import axios from 'axios';

@Injectable()
export class MessagesService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private threadsService: ThreadsService,
  ) {}

  async create(threadId: string, userId: string, createMessageDto: CreateMessageDto) {
    // Verify thread ownership
    const hasAccess = await this.threadsService.verifyThreadOwnership(threadId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('Access denied to this thread');
    }

    // Create user message
    const userMessage = await this.prisma.message.create({
      data: {
        threadId,
        role: 'USER',
        content: createMessageDto.content,
        metadata: createMessageDto.metadata || {},
      },
    });

    // If not streaming, get AI response synchronously
    if (!createMessageDto.stream) {
      const aiResponse = await this.getAIResponse(threadId, userId, createMessageDto.content);

      const assistantMessage = await this.prisma.message.create({
        data: {
          threadId,
          role: 'ASSISTANT',
          content: aiResponse.content,
          metadata: {
            thinking: aiResponse.thinking,
            sources: aiResponse.sources,
            citations: aiResponse.citations,
          },
        },
      });

      // Store sources
      if (aiResponse.sources && aiResponse.sources.length > 0) {
        await this.storeSources(threadId, aiResponse.sources);
      }

      return {
        userMessage,
        assistantMessage,
      };
    }

    return userMessage;
  }

  async findByThread(threadId: string, userId: string) {
    // Verify thread ownership
    const hasAccess = await this.threadsService.verifyThreadOwnership(threadId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('Access denied to this thread');
    }

    return this.prisma.message.findMany({
      where: { threadId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string, userId: string) {
    const message = await this.prisma.message.findUnique({
      where: { id },
      include: {
        thread: {
          select: { userId: true },
        },
      },
    });

    if (!message) {
      throw new NotFoundException(`Message with ID ${id} not found`);
    }

    if (message.thread.userId !== userId) {
      throw new ForbiddenException('Access denied to this message');
    }

    return message;
  }

  streamMessage(
    threadId: string,
    userId: string,
    content: string,
  ): Observable<MessageEvent> {
    return new Observable((subscriber) => {
      (async () => {
        try {
          // Verify thread ownership
          const hasAccess = await this.threadsService.verifyThreadOwnership(threadId, userId);
          if (!hasAccess) {
            subscriber.error(new ForbiddenException('Access denied to this thread'));
            return;
          }

          // Create user message
          const userMessage = await this.prisma.message.create({
            data: {
              threadId,
              role: 'USER',
              content,
            },
          });

          // Send user message event
          subscriber.next({
            data: JSON.stringify({
              type: 'user_message',
              message: userMessage,
            }),
          } as MessageEvent);

          // Get AI response with streaming
          const agentsUrl = process.env.AGENTS_URL || 'http://localhost:8000';
          const response = await axios.post(
            `${agentsUrl}/research`,
            {
              thread_id: threadId,
              query: content,
              user_id: userId,
            },
            {
              responseType: 'stream',
            },
          );

          let fullContent = '';
          let thinking = '';
          let sources = [];
          let citations = [];

          // Stream the response
          response.data.on('data', (chunk: Buffer) => {
            const text = chunk.toString();
            const lines = text.split('\n').filter((line) => line.trim());

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.substring(6));

                  if (data.type === 'thinking') {
                    thinking += data.content;
                    subscriber.next({
                      data: JSON.stringify({
                        type: 'thinking',
                        content: data.content,
                      }),
                    } as MessageEvent);
                  } else if (data.type === 'content') {
                    fullContent += data.content;
                    subscriber.next({
                      data: JSON.stringify({
                        type: 'content',
                        content: data.content,
                      }),
                    } as MessageEvent);
                  } else if (data.type === 'sources') {
                    sources = data.sources;
                    subscriber.next({
                      data: JSON.stringify({
                        type: 'sources',
                        sources: data.sources,
                      }),
                    } as MessageEvent);
                  } else if (data.type === 'citations') {
                    citations = data.citations;
                  }
                } catch (e) {
                  // Skip invalid JSON
                }
              }
            });
          });

          response.data.on('end', async () => {
            // Save assistant message
            const assistantMessage = await this.prisma.message.create({
              data: {
                threadId,
                role: 'ASSISTANT',
                content: fullContent,
                metadata: {
                  thinking,
                  sources,
                  citations,
                },
              },
            });

            // Store sources
            if (sources && sources.length > 0) {
              await this.storeSources(threadId, sources);
            }

            // Send completion event
            subscriber.next({
              data: JSON.stringify({
                type: 'complete',
                message: assistantMessage,
              }),
            } as MessageEvent);

            subscriber.complete();
          });

          response.data.on('error', (error: Error) => {
            subscriber.error(error);
          });
        } catch (error) {
          subscriber.error(error);
        }
      })();
    });
  }

  private async getAIResponse(threadId: string, userId: string, query: string) {
    try {
      const agentsUrl = process.env.AGENTS_URL || 'http://localhost:8000';
      const response = await axios.post(`${agentsUrl}/research`, {
        thread_id: threadId,
        query,
        user_id: userId,
      });

      return response.data;
    } catch (error) {
      throw new BadRequestException('Failed to get AI response');
    }
  }

  private async storeSources(threadId: string, sources: any[]) {
    for (const source of sources) {
      try {
        await this.prisma.source.upsert({
          where: {
            threadId_url: {
              threadId,
              url: source.url,
            },
          },
          update: {
            title: source.title,
            description: source.description,
            snippet: source.snippet,
            content: source.content,
            metadata: source.metadata || {},
          },
          create: {
            threadId,
            url: source.url,
            title: source.title,
            description: source.description,
            snippet: source.snippet,
            content: source.content,
            metadata: source.metadata || {},
          },
        });
      } catch (e) {
        // Skip duplicates
        console.error('Error storing source:', e.message);
      }
    }
  }
}
