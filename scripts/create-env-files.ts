import { copyFileSync, existsSync } from 'node:fs';

const examples = [
  ['client/.env.example', 'client/.env'],
  ['server/.env.example', 'server/.env'],
  ['server/.env.remote.example', 'server/.env.remote'],
];

for (const [source, target] of examples) {
  if (existsSync(target)) {
    console.log(`Kept existing ${target}`);
    continue;
  }

  copyFileSync(source, target);
  console.log(`Created ${target}`);
}
