import type { RequestStatus } from '@prisma/client';
import { ConflictError, ForbiddenError } from '../../utils/errors';

export interface ReviewCustomerSummary {
  id: string;
  name: string;
}

export interface PublicReviewDto {
  id: string;
  requestId: string;
  providerId: string;
  rating: number;
  comment: string;
  customer: ReviewCustomerSummary;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Enforces NFR-07 / G-07: only COMPLETED requests without an existing review can be reviewed.
 */
export function assertReviewCreationEligibility(params: {
  requestStatus: RequestStatus;
  hasExistingReview: boolean;
}): void {
  if (params.requestStatus !== 'COMPLETED') {
    throw new ConflictError('Only completed service requests can be reviewed.');
  }

  if (params.hasExistingReview) {
    throw new ConflictError(
      'A review has already been submitted for this service request.'
    );
  }
}

/**
 * Enforces FR-10: only the customer who authored the review can edit or delete it.
 */
export function assertReviewAuthorOwnership(
  reviewCustomerId: string,
  actorUserId: string
): void {
  if (reviewCustomerId !== actorUserId) {
    throw new ForbiddenError('You can only modify your own reviews.');
  }
}

/**
 * Calculates rounded 1-decimal rating average and count from integer star ratings.
 */
export function calculateRatingSummary(ratings: number[]): {
  averageRating: number | null;
  reviewCount: number;
} {
  const reviewCount = ratings.length;
  if (reviewCount === 0) {
    return { averageRating: null, reviewCount: 0 };
  }

  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  const averageRating = Math.round((total / reviewCount) * 10) / 10;
  return { averageRating, reviewCount };
}
