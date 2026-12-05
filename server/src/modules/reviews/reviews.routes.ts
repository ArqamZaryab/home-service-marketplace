import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { reviewsController } from './reviews.controller';
import {
  createReviewSchema,
  reviewsListQuerySchema,
  updateReviewSchema,
} from './reviews.schema';

const reviewsRouter = Router();

reviewsRouter.post(
  '/',
  authenticate,
  requireRole('CUSTOMER'),
  validate(createReviewSchema),
  reviewsController.create
);

reviewsRouter.patch(
  '/:id',
  authenticate,
  requireRole('CUSTOMER'),
  validate(updateReviewSchema),
  reviewsController.update
);

reviewsRouter.delete(
  '/:id',
  authenticate,
  requireRole('CUSTOMER'),
  reviewsController.remove
);

const providerReviewsRouter = Router({ mergeParams: true });
providerReviewsRouter.get(
  '/',
  validate(reviewsListQuerySchema, 'query'),
  reviewsController.listByProvider
);

export { providerReviewsRouter, reviewsRouter };
