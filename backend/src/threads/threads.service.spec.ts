import { Test, TestingModule } from '@nestjs/testing';
import { ThreadsService } from './threads.service';
import { PrismaService } from '../common/prisma/prisma.service';

describe('ThreadsService', () => {
  let service: ThreadsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ThreadsService,
        {
          provide: PrismaService,
          useValue: {
            thread: {
              create: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
              count: jest.fn(),
            },
            message: {
              findMany: jest.fn(),
              count: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<ThreadsService>(ThreadsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a thread', async () => {
    const mockThread = {
      id: '1',
      userId: 'user1',
      title: 'Test Thread',
      description: 'Test Description',
      createdAt: new Date(),
      updatedAt: new Date(),
      messages: [],
      _count: { messages: 0, sources: 0 },
    };

    jest.spyOn(prisma.thread, 'create').mockResolvedValue(mockThread as any);

    const result = await service.create('user1', {
      title: 'Test Thread',
      description: 'Test Description',
    });

    expect(result).toEqual(mockThread);
  });

  it('should find all threads for a user', async () => {
    const mockThreads = [
      {
        id: '1',
        userId: 'user1',
        title: 'Thread 1',
        messages: [],
        _count: { messages: 0, sources: 0 },
      },
    ];

    jest.spyOn(prisma.thread, 'findMany').mockResolvedValue(mockThreads as any);
    jest.spyOn(prisma.thread, 'count').mockResolvedValue(1);

    const result = await service.findAllByUser('user1');

    expect(result.threads).toEqual(mockThreads);
    expect(result.total).toBe(1);
  });
});
