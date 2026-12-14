import { prisma } from '../../shared/db/prisma.js';

export async function listItems() {
  return prisma.item.findMany({
    select: { id: true, name: true },
    orderBy: { id: 'asc' },
    take: 50,
  });
}
