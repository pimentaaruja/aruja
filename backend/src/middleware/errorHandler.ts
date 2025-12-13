import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';
import { ApiResponse } from '../types/index.js';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    const response: ApiResponse = {
      success: false,
      error: err.message,
      message: err.message,
    };
    res.status(err.statusCode).json(response);
    return;
  }

  logger.error('Unhandled error:', err);

  const response: ApiResponse = {
    success: false,
    error: 'Internal server error',
    message: 'An unexpected error occurred',
  };
  res.status(500).json(response);
};

export const notFoundHandler = (_req: Request, res: Response): void => {
  const response: ApiResponse = {
    success: false,
    error: 'Not found',
    message: 'The requested resource was not found',
  };
  res.status(404).json(response);
};
