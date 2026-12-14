import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (process.env.CONFIRM_REMOTE_RESET !== 'true') {
  throw new Error(
    'Remote reset blocked. Set CONFIRM_REMOTE_RESET=true in server/.env.remote to confirm.'
  );
}

if (!process.env.DIRECT_DATABASE_URL) {
  throw new Error(
    'DIRECT_DATABASE_URL must be set before resetting the remote database.'
  );
}

console.warn(
  'Resetting remote migrations will permanently delete application data.'
);

const prismaCli = fileURLToPath(
  new URL('../node_modules/prisma/build/index.js', import.meta.url)
);
const result = spawnSync(
  process.execPath,
  [prismaCli, 'migrate', 'reset', '--force'],
  { env: process.env, stdio: 'inherit' }
);

if (result.error) throw result.error;
if (result.status !== 0) {
  process.exitCode = result.status ?? 1;
}
