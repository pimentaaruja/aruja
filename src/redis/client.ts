import { createClient } from 'redis';
import { config } from '@/config/index.js';
import logger from '@/logger/index.js';

let redisClient: ReturnType<typeof createClient> | null = null;
let isConnected = false;

export async function initRedis(): Promise<boolean> {
  if (!config.redis.enabled) {
    logger.info('Redis is disabled in configuration');
    return true;
  }

  try {
    redisClient = createClient({
      url: config.redis.url,
    });

    redisClient.on('error', (err) => {
      logger.error({ err }, 'Redis client error');
      isConnected = false;
    });

    redisClient.on('connect', () => {
      logger.info('Redis connected');
      isConnected = true;
    });

    redisClient.on('disconnect', () => {
      logger.warn('Redis disconnected');
      isConnected = false;
    });

    await redisClient.connect();
    isConnected = true;
    logger.info('Redis client initialized');
    return true;
  } catch (error) {
    logger.error({ error }, 'Failed to initialize Redis client');
    isConnected = false;
    return false;
  }
}

export function getRedisClient() {
  return redisClient;
}

export function isRedisConnected(): boolean {
  return isConnected && redisClient !== null;
}

export async function closeRedis(): Promise<void> {
  if (redisClient) {
    try {
      await redisClient.quit();
      isConnected = false;
      logger.info('Redis client closed');
    } catch (error) {
      logger.error({ error }, 'Error closing Redis client');
    }
  }
}
