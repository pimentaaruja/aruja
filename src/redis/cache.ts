import { getRedisClient, isRedisConnected } from '@/redis/client.js';
import { config } from '@/config/index.js';
import logger from '@/logger/index.js';

export interface CacheOptions {
  ttl?: number; // in seconds
}

export async function getCached<T>(key: string): Promise<T | null> {
  if (!isRedisConnected()) {
    return null;
  }

  try {
    const client = getRedisClient();
    if (!client) return null;

    const cached = await client.get(key);
    if (cached) {
      logger.debug({ key }, 'Cache hit');
      return JSON.parse(cached) as T;
    }
    logger.debug({ key }, 'Cache miss');
    return null;
  } catch (error) {
    logger.error({ error, key }, 'Error retrieving from cache');
    return null;
  }
}

export async function setCached<T>(
  key: string,
  value: T,
  options?: CacheOptions
): Promise<boolean> {
  if (!isRedisConnected()) {
    return false;
  }

  try {
    const client = getRedisClient();
    if (!client) return false;

    const ttl = options?.ttl || config.cache.ttl;
    const serialized = JSON.stringify(value);

    await client.setEx(key, ttl, serialized);
    logger.debug({ key, ttl }, 'Value cached');
    return true;
  } catch (error) {
    logger.error({ error, key }, 'Error setting cache');
    return false;
  }
}

export async function deleteCached(key: string): Promise<boolean> {
  if (!isRedisConnected()) {
    return false;
  }

  try {
    const client = getRedisClient();
    if (!client) return false;

    const deleted = await client.del(key);
    logger.debug({ key, deleted }, 'Cache entry deleted');
    return deleted > 0;
  } catch (error) {
    logger.error({ error, key }, 'Error deleting from cache');
    return false;
  }
}

export async function clearCache(pattern: string): Promise<number> {
  if (!isRedisConnected()) {
    return 0;
  }

  try {
    const client = getRedisClient();
    if (!client) return 0;

    const keys = await client.keys(pattern);
    if (keys.length === 0) return 0;

    const deleted = await client.del(keys);
    logger.debug({ pattern, deleted }, 'Cache entries cleared');
    return deleted;
  } catch (error) {
    logger.error({ error, pattern }, 'Error clearing cache');
    return 0;
  }
}
