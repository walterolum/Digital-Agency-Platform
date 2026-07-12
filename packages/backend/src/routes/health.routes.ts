import { Router, Request, Response } from 'express';
import { prisma } from '../database/prisma';
import { redis } from '../database/redis';

export const healthRouter = Router();

healthRouter.get('/', async (_req: Request, res: Response) => {
  const checks = {
    server: 'ok',
    database: 'unknown',
    redis: 'unknown',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.database = 'ok';
  } catch {
    checks.database = 'error';
  }

  if (redis) {
    try {
      await redis.ping();
      checks.redis = 'ok';
    } catch {
      checks.redis = 'error';
    }
  }

  const isHealthy = checks.server === 'ok' && checks.database === 'ok';
  res.status(isHealthy ? 200 : 503).json({ success: true, data: checks });
});
