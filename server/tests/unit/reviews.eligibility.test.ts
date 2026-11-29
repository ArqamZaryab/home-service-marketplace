import type { RequestStatus } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import {
  createReviewSchema,
  updateReviewSchema,
} from '../../src/modules/reviews/reviews.schema';
import {
  assertReviewAuthorOwnership,
  assertReviewCreationEligibility,
  calculateRatingSummary,
} from '../../src/modules/reviews/reviews.types';
import { ConflictError, ForbiddenError } from '../../src/utils/errors';

describe('Reviews Eligibility, Ownership, Rating Math & Validation (M4)', () => {
  it('allows review creation only for COMPLETED requests without an existing review', () => {
    expect(() =>
      assertReviewCreationEligibility({
        requestStatus: 'COMPLETED',
        hasExistingReview: false,
      })
    ).not.toThrow();

    const nonCompleted: RequestStatus[] = [
      'PENDING',
      'ACCEPTED',
      'DECLINED',
      'CANCELLED',
    ];
    for (const status of nonCompleted) {
      expect(() =>
        assertReviewCreationEligibility({
          requestStatus: status,
          hasExistingReview: false,
        })
      ).toThrow(ConflictError);
    }

    expect(() =>
      assertReviewCreationEligibility({
        requestStatus: 'COMPLETED',
        hasExistingReview: true,
      })
    ).toThrow(ConflictError);
  });

  it('enforces review author ownership', () => {
    expect(() => assertReviewAuthorOwnership('cust-1', 'cust-1')).not.toThrow();
    expect(() => assertReviewAuthorOwnership('cust-1', 'cust-2')).toThrow(ForbiddenError);
  });

  it('calculates rating average and count accurately', () => {
    expect(calculateRatingSummary([])).toEqual({
      averageRating: null,
      reviewCount: 0,
    });
    expect(calculateRatingSummary([5, 4, 5])).toEqual({
      averageRating: 4.7,
      reviewCount: 3,
    });
    expect(calculateRatingSummary([4, 5])).toEqual({
      averageRating: 4.5,
      reviewCount: 2,
    });
  });

  it('validates createReviewSchema and updateReviewSchema', () => {
    expect(
      createReviewSchema.safeParse({
        requestId: '',
        rating: 6,
        comment: 'ok',
      }).success
    ).toBe(false);

    expect(
      createReviewSchema.safeParse({
        requestId: 'req_123',
        rating: 4.5,
        comment: 'Great service!',
      }).success
    ).toBe(false);

    expect(
      createReviewSchema.safeParse({
        requestId: 'req_123',
        rating: 5,
        comment: 'Prompt and clean plumbing repair.',
      }).success
    ).toBe(true);

    expect(updateReviewSchema.safeParse({}).success).toBe(false);
    expect(updateReviewSchema.safeParse({ rating: 4 }).success).toBe(true);
  });
});
