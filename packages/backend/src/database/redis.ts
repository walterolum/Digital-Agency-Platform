import Redis from 'ioredis';
import { config } from '../config';
import { logger } from '../utils/logger';

let redis: Redis | null = null;

try {
  redis = new Redis(config.redis.url, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      if (times > 3) {
        logger.warn('Redis connection failed after 3 retries, continuing without cache');
        return null;
      }
      return Math.min(times * 200, 2000);
    },
    lazyConnect: true,
  });

  redis.on('error', (err) => {
    logger.warn('Redis connection error:', err.message);
  });

  redis.on('connect', () => {
    logger.info('Redis connected');
  });
} catch (error) {
  logger.warn('Redis initialization failed, continuing without cache');
}

export { redis };
