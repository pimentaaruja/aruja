import { describe, it, expect } from 'vitest';
import { config } from '@/config/index.js';

describe('Configuration', () => {
  it('should load configuration', () => {
    expect(config.port).toBeDefined();
    expect(typeof config.port).toBe('number');
  });

  it('should have valid redis config', () => {
    expect(config.redis).toBeDefined();
    expect(config.redis.url).toBeDefined();
  });

  it('should have rate limit configuration', () => {
    expect(config.rateLimit).toBeDefined();
    expect(config.rateLimit.windowMs).toBe(30000);
    expect(config.rateLimit.maxRequests).toBe(1);
  });

  it('should have cache configuration', () => {
    expect(config.cache).toBeDefined();
    expect(config.cache.ttl).toBe(3600);
  });

  it('should have API configuration', () => {
    expect(config.api).toBeDefined();
    expect(config.api.timeout).toBeDefined();
    expect(config.api.userAgent).toBeDefined();
  });
});
