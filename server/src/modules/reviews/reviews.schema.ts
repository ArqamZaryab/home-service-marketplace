import { z } from 'zod';
import { createPaginationQuerySchema } from '../../utils/pagination';

const ratingSchema = z
  .number({
    required_error: 'Rating is required.',
    invalid_type_error: 'Rating must be a number between 1 and 5.',
  })
  .int('Rating must be a whole number.')
  .min(1, 'Rating must be at least 1 star.')
  .max(5, 'Rating cannot exceed 5 stars.');

const commentSchema = z
  .string({ required_error: 'Review comment is required.' })
  .trim()
  .min(5, 'Review comment must be at least 5 characters.')
  .max(1000, 'Review comment must be 1000 characters or fewer.');

export const reviewsListQuerySchema = createPaginationQuerySchema(10);

export const createReviewSchema = z
  .object({
    requestId: z
      .string({ required_error: 'Service request is required.' })
      .trim()
      .min(1, 'Service request is required.'),
    rating: ratingSchema,
    comment: commentSchema,
  })
  .strict();

export const updateReviewSchema = z
  .object({
    rating: ratingSchema.optional(),
    comment: commentSchema.optional(),
  })
  .refine((data) => data.rating !== undefined || data.comment !== undefined, {
    message: 'Provide a rating or comment to update.',
  });

export type ReviewsListQuery = z.infer<typeof reviewsListQuerySchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
