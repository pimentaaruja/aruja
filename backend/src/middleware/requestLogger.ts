import { Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';
import { CustomRequest } from '../types/index.js';

export const requestLogger = (
  req: CustomRequest,
  res: Response,
  next: NextFunction
): void => {
  req.startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - (req.startTime || 0);
    const statusColor = res.statusCode >= 400 ? '\x1b[31m' : '\x1b[32m';
    const reset = '\x1b[0m';

    logger.info(
      `${req.method} ${req.path} ${statusColor}${res.statusCode}${reset} ${duration}ms`
    );
  });

  next();
};
