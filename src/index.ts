import express, { Express, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';
import { config } from '@/config/index.js';
import { httpLogger } from '@/logger/index.js';
import logger from '@/logger/index.js';
import { initRedis, closeRedis } from '@/redis/client.js';
import { createRateLimiter } from '@/middleware/rateLimiter.js';
import { errorHandler } from '@/middleware/errorHandler.js';
import { initializeAirportCache } from '@/services/airportService.js';

// Import routes
import weatherRoutes from '@/routes/weather.js';
import flightsRoutes from '@/routes/flights.js';
import airportRoutes from '@/routes/airports.js';
import healthRoutes from '@/routes/health.js';

const app: Express = express();

// Middleware setup
// Security headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
    methods: ['GET', 'HEAD', 'OPTIONS'],
    maxAge: 86400,
  })
);

// Compression
app.use(compression());

// Request logging
app.use(httpLogger);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Rate limiting
app.use(createRateLimiter());

// Request ID middleware for tracking
app.use((req: Request, res: Response, next: NextFunction) => {
  const requestId = req.headers['x-request-id'] || `${Date.now()}-${Math.random()}`;
  res.setHeader('x-request-id', requestId);
  Object.defineProperty(req, 'id', {
    value: requestId,
    enumerable: true,
  });
  next();
});

// API Routes
app.use('/weather', weatherRoutes);
app.use('/flights', flightsRoutes);
app.use('/airports', airportRoutes);
app.use('/health', healthRoutes);

// Root endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'AeroTrack API',
    version: '1.0.0',
    description: 'Aviation data aggregation API',
    endpoints: {
      health: '/health',
      weather: '/weather/:icao',
      flights: '/flights/bbox',
      airports: '/airports/search',
    },
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route not found: ${req.method} ${req.path}`,
    },
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use(errorHandler);

// Server initialization
let server: ReturnType<typeof app.listen> | undefined;

async function start() {
  try {
    // Initialize Redis
    logger.info('Initializing Redis...');
    await initRedis();

    // Initialize airport cache
    logger.info('Initializing airport cache...');
    await initializeAirportCache();

    // Start server
    server = app.listen(config.port, () => {
      logger.info({ port: config.port }, 'Server started successfully');
    });

    // Handle graceful shutdown
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (error) {
    logger.error({ error }, 'Failed to start server');
    process.exit(1);
  }
}

async function shutdown() {
  logger.info('Shutting down gracefully...');

  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed');
      await closeRedis();
      logger.info('Redis connection closed');
      process.exit(0);
    });

    // Force shutdown after 30 seconds
    setTimeout(() => {
      logger.error('Forced shutdown due to timeout');
      process.exit(1);
    }, 30000);
  }
}

// Start the application
start();

export default app;
