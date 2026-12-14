import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { prisma } from '../../../../src/shared/db/prisma.js';
import {
  request,
  startTestApp,
  type RunningTestApp,
} from '../../helpers/index.js';

let api: RunningTestApp;

before(async () => {
  await prisma.$connect();
  api = await startTestApp();
});

after(async () => {
  await api.close();
  await prisma.$disconnect();
});

test('health endpoint confirms API and PostgreSQL connectivity', async () => {
  const response = await request(api.baseUrl, '/api/health', {
    headers: { Origin: 'http://localhost:5173' },
  });

  assert.equal(response.status, 200);
  assert.equal(
    response.headers.get('access-control-allow-origin'),
    'http://localhost:5173'
  );
  assert.deepEqual(await response.json(), {
    status: 'connected',
    database: 'connected',
  });
});

test('items endpoint returns the seeded database item', async () => {
  const response = await request(api.baseUrl, '/api/items');
  assert.equal(response.status, 200);

  const body: unknown = await response.json();
  assert.ok(typeof body === 'object' && body !== null && 'items' in body);
  assert.ok(Array.isArray(body.items));
  assert.ok(
    body.items.some(
      (item: unknown) =>
        typeof item === 'object' &&
        item !== null &&
        'name' in item &&
        item.name === 'Welcome to your app'
    )
  );
});
