import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import helmet from 'helmet';
import { listItems } from './features/items/items.repository.js';
import { checkObjectStorage } from './features/storage/storage.service.js';
import { prisma } from './shared/db/prisma.js';

const app = express();
const allowedOrigins = new Set(
  (process.env.CLIENT_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Origin is not allowed by CORS'));
    },
  })
);
app.use(express.json());

app.get('/api/health', async (_request, response, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    response.json({ status: 'connected', database: 'connected' });
  } catch (error) {
    next(error);
  }
});

app.get('/api/items', async (_request, response, next) => {
  try {
    response.json({ items: await listItems() });
  } catch (error) {
    next(error);
  }
});

app.get('/api/storage/health', async (_request, response, next) => {
  try {
    await checkObjectStorage();
    response.json({ status: 'connected' });
  } catch (error) {
    next(error);
  }
});

const errorHandler: ErrorRequestHandler = (
  error,
  _request,
  response,
  _next
) => {
  console.error(error);
  response
    .status(500)
    .json({ error: 'The server could not complete the request.' });
};

app.use(errorHandler);

export default app;
