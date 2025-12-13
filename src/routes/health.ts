import { Router, Request, Response } from 'express';
import { isRedisConnected } from '@/redis/client.js';
import { asyncHandler } from '@/middleware/errorHandler.js';

const router = Router();

/**
 * GET /health
 * Health check endpoint
 */
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const health = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      redis: isRedisConnected() ? 'connected' : 'disconnected',
      memory: process.memoryUsage(),
    };

    res.json(health);
  })
);

export default router;
