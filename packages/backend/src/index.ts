import { createApp } from './app';
import { config } from './config';
import { logger } from './utils/logger';
import { prisma } from './database/prisma';
import { redis } from './database/redis';
import { templateEngine } from '@digital-agency/generators';

async function bootstrap() {
  try {
    void templateEngine;

    // Try to connect to database, but don't crash if unavailable
    try {
      await prisma.$connect();
      logger.info('Database connected');
    } catch (dbError) {
      logger.warn('Database connection failed - running in degraded mode (no persistence)');
    }

    // Try to connect to Redis, but don't crash if unavailable
    try {
      if (redis) {
        await redis.ping();
        logger.info('Redis connected');
      }
    } catch (redisError) {
      logger.warn('Redis connection failed - running without cache');
    }

    logger.info('Generator templates registered');

    const app = await createApp();

    app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
      logger.info(`API: ${config.apiUrl}/api/${config.apiVersion}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await prisma.$disconnect();
  if (redis) redis.disconnect();
  process.exit(0);
});

bootstrap();
