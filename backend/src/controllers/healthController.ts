import { Request, Response } from 'express';
import { ApiResponse } from '../types/index.js';

export const getHealth = (_req: Request, res: Response): void => {
  const response: ApiResponse = {
    success: true,
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
    },
    message: 'Server is healthy',
  };

  res.json(response);
};
