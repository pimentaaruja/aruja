import rateLimit from 'express-rate-limit';
import { config } from '@/config/index.js';

export const createRateLimiter = () => {
  return rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    message: {
      error: 'Too many requests, please try again later.',
      retryAfter: Math.ceil(config.rateLimit.windowMs / 1000),
    },
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => {
      // Skip rate limiting for health check
      return req.path === '/health';
    },
  });
};

export const weatherRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: {
    error: 'Too many weather requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const flightsRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: {
    error: 'Too many flights requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const airportRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  message: {
    error: 'Too many airport requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
