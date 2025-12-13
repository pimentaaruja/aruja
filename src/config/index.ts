import dotenv from 'dotenv';

dotenv.config();

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  logLevel: process.env.LOG_LEVEL || 'info',

  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    enabled: process.env.REDIS_ENABLED !== 'false',
  },

  cache: {
    ttl: parseInt(process.env.CACHE_TTL || '3600', 10), // 1 hour in seconds
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '30000', 10), // 30 seconds
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '1', 10),
  },

  api: {
    timeout: parseInt(process.env.API_TIMEOUT || '10000', 10), // 10 seconds
    userAgent: process.env.USER_AGENT || 'AeroTrack/1.0 (https://aerotrack.io)',
  },

  keys: {
    openskyUsername: process.env.OPENSKY_USERNAME,
    openskyPassword: process.env.OPENSKY_PASSWORD,
    avwxApiKey: process.env.AVWX_API_KEY,
    brightSkyApiKey: process.env.BRIGHT_SKY_API_KEY,
  },
};

export type Config = typeof config;
