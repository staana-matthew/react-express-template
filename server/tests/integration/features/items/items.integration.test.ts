import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { listItems } from '../../../../src/features/items/items.repository.js';
import { prisma } from '../../../../src/shared/db/prisma.js';

before(async () => {
  await prisma.$connect();
});

after(async () => {
  await prisma.$disconnect();
});

test('items repository returns seeded rows in stable order', async () => {
  const items = await listItems();

  assert.ok(items.some((item) => item.name === 'Welcome to your app'));
  assert.deepEqual(
    items.map((item) => item.id),
    [...items.map((item) => item.id)].sort((left, right) => left - right)
  );
  assert.ok(items.length <= 50);
});
