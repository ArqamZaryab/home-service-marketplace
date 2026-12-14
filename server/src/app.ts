import crypto from 'node:crypto';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { env } from './config/env';
import { getAllowedClientOrigins } from './config/origins';
import { prisma } from './config/prisma';
import { csrfProtection } from './middleware/csrfProtection';
import { errorHandler } from './middleware/errorHandler';
import { adminRouter } from './modules/admin/admin.routes';
import { authRouter } from './modules/auth/auth.routes';
import { categoriesRouter } from './modules/categories/categories.routes';
import { providersRouter } from './modules/providers/providers.routes';
import { requestsRouter } from './modules/requests/requests.routes';
import { providerReviewsRouter, reviewsRouter } from './modules/reviews/reviews.routes';
import { NotFoundError } from './utils/errors';
import { logger } from './utils/logger';
import { sendSuccess } from './utils/response';

const SAFE_REQUEST_ID_PATTERN = /^[a-zA-Z0-9._-]+$/;

export function createApp(configureExtraRoutes?: (app: Express) => void) {
  const app = express();

  if (env.NODE_ENV === 'production' || process.env.VERCEL === '1') {
    app.set('trust proxy', 1);
  }

  app.use(
    pinoHttp({
      logger,
      genReqId(req, res) {
        const rawHeader = req.headers['x-request-id'];
        const candidate = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
        const trimmed = typeof candidate === 'string' ? candidate.trim() : '';
        const id =
          trimmed.length > 0 &&
          trimmed.length <= 128 &&
          SAFE_REQUEST_ID_PATTERN.test(trimmed)
            ? trimmed
            : crypto.randomUUID();
        res.setHeader('X-Request-Id', id);
        return id;
      },
      customLogLevel(req, res, err) {
        if (err || res.statusCode >= 500) {
          return 'error';
        }
        if (res.statusCode >= 400) {
          return 'warn';
        }
        const url = req.url ?? '';
        if (url === '/api/v1/health' || url.startsWith('/api/v1/health?')) {
          return 'debug';
        }
        return 'info';
      },
    })
  );

  app.use(helmet());
  app.use(
    cors({
      origin(requestOrigin, callback) {
        if (!requestOrigin || getAllowedClientOrigins().has(requestOrigin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
      allowedHeaders: ['Content-Type', 'X-Requested-With', 'X-Request-Id'],
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use('/api/v1', csrfProtection);

  app.get('/api/v1/health', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      logger.error({ err: error }, 'Healthcheck database connectivity failed');
      res.status(503).json({
        success: false,
        message: 'Database connection failed.',
        data: {
          status: 'error',
          database: 'disconnected',
          schemaReady: false,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    try {
      const categoriesCount = await prisma.serviceCategory.count();
      sendSuccess(
        res,
        {
          status: 'ok',
          database: 'connected',
          schemaReady: true,
          categoriesSeeded: categoriesCount > 0,
          timestamp: new Date().toISOString(),
        },
        'Service is healthy.'
      );
    } catch (error) {
      logger.error({ err: error }, 'Healthcheck schema verification failed');
      res.status(503).json({
        success: false,
        message: 'Database connected, but tables are not initialized yet.',
        data: {
          status: 'error',
          database: 'schema_missing',
          schemaReady: false,
          timestamp: new Date().toISOString(),
        },
      });
    }
  });

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/categories', categoriesRouter);
  app.use('/api/v1/providers/:providerId/reviews', providerReviewsRouter);
  app.use('/api/v1/providers', providersRouter);
  app.use('/api/v1/requests', requestsRouter);
  app.use('/api/v1/reviews', reviewsRouter);
  app.use('/api/v1/admin', adminRouter);

  if (configureExtraRoutes) {
    configureExtraRoutes(app);
  }

  app.use((req, _res, next) => {
    next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found.`));
  });

  app.use(errorHandler);

  return app;
}

export const app = createApp();
export default app;
