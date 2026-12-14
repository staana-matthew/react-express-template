import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'src/db/schema.prisma',
  migrations: {
    path: 'src/db/migrations',
    seed: 'tsx src/db/seed.ts',
  },
  datasource: {
    url: env('DIRECT_DATABASE_URL'),
  },
});
