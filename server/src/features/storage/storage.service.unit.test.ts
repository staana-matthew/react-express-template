import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkObjectStorage } from './storage.service.js';

test('storage health check reports missing configuration instead of succeeding', async () => {
  const required = [
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'AWS_ENDPOINT_URL_S3',
    'AWS_REGION',
    'NEON_STORAGE_BUCKET',
  ] as const;
  const previous = new Map(required.map((key) => [key, process.env[key]]));

  try {
    for (const key of required) delete process.env[key];
    await assert.rejects(
      checkObjectStorage(),
      /Missing object storage configuration: AWS_ENDPOINT_URL_S3/
    );
  } finally {
    for (const key of required) {
      const value = previous.get(key);
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
