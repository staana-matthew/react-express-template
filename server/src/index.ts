import app from './app.js';
import { prisma } from './shared/db/prisma.js';

const port = Number(process.env.PORT || 3000);
const server = app.listen(port, () => {
  console.log(`API listening on port ${port}`);
});

function shutdown() {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
