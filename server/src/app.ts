import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { errorHandler } from './middleware/errorHandler';
import { adminRouter } from './modules/admin/admin.routes';
import { authRouter } from './modules/auth/auth.routes';
import { categoriesRouter } from './modules/categories/categories.routes';
import { providersRouter } from './modules/providers/providers.routes';
import { requestsRouter } from './modules/requests/requests.routes';
import { providerReviewsRouter, reviewsRouter } from './modules/reviews/reviews.routes';
import { NotFoundError } from './utils/errors';
import { sendSuccess } from './utils/response';

export function createApp(configureExtraRoutes?: (app: Express) => void) {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/v1/health', async (_req, res, next) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      sendSuccess(
        res,
        {
          status: 'ok',
          database: 'connected',
          timestamp: new Date().toISOString(),
        },
        'Service is healthy.'
      );
    } catch (error) {
      next(error);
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
