import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../../utils/errors';
import { sendSuccess } from '../../utils/response';
import type {
  CreateReviewInput,
  ReviewsListQuery,
  UpdateReviewInput,
} from './reviews.schema';
import { reviewsService } from './reviews.service';

export const reviewsController = {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication is required.');
      }
      const review = await reviewsService.createReview(
        req.user.id,
        req.body as CreateReviewInput
      );
      sendSuccess(res, { review }, 'Review submitted successfully.', 201);
    } catch (error) {
      next(error);
    }
  },

  async listByProvider(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await reviewsService.listProviderReviews(
        req.params.providerId,
        req.query as unknown as ReviewsListQuery
      );
      sendSuccess(res, result, 'Provider reviews retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication is required.');
      }
      const review = await reviewsService.updateReview(
        req.params.id,
        req.user.id,
        req.body as UpdateReviewInput
      );
      sendSuccess(res, { review }, 'Review updated successfully.');
    } catch (error) {
      next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication is required.');
      }
      await reviewsService.deleteReview(req.params.id, req.user.id);
      sendSuccess(res, null, 'Review deleted successfully.');
    } catch (error) {
      next(error);
    }
  },
};
