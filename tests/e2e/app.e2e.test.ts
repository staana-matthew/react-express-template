import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { prisma } from '../../server/src/shared/db/prisma.js';
import {
  request,
  startTestApp,
  type RunningTestApp,
} from '../../server/tests/integration/helpers/index.js';

let api: RunningTestApp;

before(async () => {
  await prisma.$connect();
  api = await startTestApp();
});

after(async () => {
  await api.close();
  await prisma.$disconnect();
});

test('API e2e test exposes database-backed endpoints to the client origin', async () => {
  const healthResponse = await request(api.baseUrl, '/api/health', {
    headers: { Origin: 'http://localhost:5173' },
  });
  assert.equal(healthResponse.status, 200);
  assert.equal(
    healthResponse.headers.get('access-control-allow-origin'),
    'http://localhost:5173'
  );
  assert.deepEqual(await healthResponse.json(), {
    status: 'connected',
    database: 'connected',
  });

  const itemsResponse = await request(api.baseUrl, '/api/items');
  assert.equal(itemsResponse.status, 200);
  const body: unknown = await itemsResponse.json();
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
