import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL must be set before seeding.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

try {
  const existing = await prisma.item.findFirst({
    where: { name: 'Welcome to your app' },
    select: { id: true },
  });

  if (!existing) {
    await prisma.item.create({ data: { name: 'Welcome to your app' } });
  }

  console.log('Seed complete.');
} finally {
  await prisma.$disconnect();
}
