import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './utils/config.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

export function createApp(): Application {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: config.cors.origin,
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(requestLogger);

  app.use(config.api.prefix, routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
