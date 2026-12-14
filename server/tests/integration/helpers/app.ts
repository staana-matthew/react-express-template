import { once } from 'node:events';
import type { Server } from 'node:http';
import app from '../../../src/app.js';

export interface RunningTestApp {
  baseUrl: string;
  close: () => Promise<void>;
}

export async function startTestApp(): Promise<RunningTestApp> {
  const server: Server = app.listen(0);
  await once(server, 'listening');
  const address = server.address();

  if (!address || typeof address === 'string') {
    throw new Error('The test API did not bind to a TCP port.');
  }

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  };
}
