import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create test user
  const hashedPassword = await bcrypt.hash('password123', 10);

  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      password: hashedPassword,
      name: 'Test User',
    },
  });

  console.log('✅ Created test user:', testUser.email);

  // Create sample thread
  const sampleThread = await prisma.thread.create({
    data: {
      userId: testUser.id,
      title: 'Sample Financial Research',
      description: 'A sample thread for testing the financial research capabilities',
      messages: {
        create: [
          {
            role: 'USER',
            content: 'What is the current market outlook for tech stocks?',
          },
          {
            role: 'ASSISTANT',
            content: 'Let me research the current market outlook for technology stocks...',
            metadata: {
              thinking: 'User is asking about tech stock outlook. I should gather recent market data and analyst opinions.',
              sources_used: [],
            },
          },
        ],
      },
    },
  });

  console.log('✅ Created sample thread:', sampleThread.title);

  // Create sample sources
  await prisma.source.createMany({
    data: [
      {
        threadId: sampleThread.id,
        url: 'https://www.example.com/tech-outlook-2024',
        title: 'Tech Stock Outlook 2024',
        description: 'Analysis of technology sector performance and predictions',
        snippet: 'Technology stocks are showing mixed signals in Q4 2024...',
        metadata: {
          domain: 'example.com',
          publishedDate: '2024-01-15',
          credibility: 'high',
        },
      },
      {
        threadId: sampleThread.id,
        url: 'https://www.bloomberg.com/sample-article',
        title: 'Market Analysis: Tech Sector',
        description: 'Bloomberg analysis of current tech market conditions',
        snippet: 'Recent earnings reports suggest cautious optimism...',
        metadata: {
          domain: 'bloomberg.com',
          publishedDate: '2024-01-14',
          credibility: 'very-high',
        },
      },
    ],
  });

  console.log('✅ Created sample sources');

  // Create sample memory entries
  await prisma.memory.createMany({
    data: [
      {
        userId: testUser.id,
        threadId: sampleThread.id,
        type: 'SEMANTIC',
        content: 'User frequently asks about technology stock analysis',
        metadata: {
          embedding: null, // Would be populated by vector service
          frequency: 3,
          lastAccessed: new Date(),
        },
      },
      {
        userId: testUser.id,
        type: 'PROCEDURAL',
        content: 'When analyzing stocks, always include: fundamentals, technicals, market sentiment, and recent news',
        metadata: {
          embedding: null,
          importance: 'high',
        },
      },
    ],
  });

  console.log('✅ Created sample memory entries');

  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });