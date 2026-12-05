import { Prisma } from '@prisma/client';
import { ConflictError, NotFoundError } from '../../utils/errors';
import {
  buildPaginationMeta,
  getSkipTake,
  type PaginatedResult,
} from '../../utils/pagination';
import { providersService } from '../providers/providers.service';
import { requestsService } from '../requests/requests.service';
import {
  reviewsRepository,
  type ReviewWithCustomer,
} from './reviews.repository';
import type {
  CreateReviewInput,
  ReviewsListQuery,
  UpdateReviewInput,
} from './reviews.schema';
import {
  assertReviewAuthorOwnership,
  assertReviewCreationEligibility,
  type PublicReviewDto,
} from './reviews.types';

function toPublicReviewDto(record: ReviewWithCustomer): PublicReviewDto {
  return {
    id: record.id,
    requestId: record.requestId,
    providerId: record.providerId,
    rating: record.rating,
    comment: record.comment,
    customer: {
      id: record.customer.id,
      name: record.customer.name,
    },
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export const reviewsService = {
  async createReview(
    customerUserId: string,
    input: CreateReviewInput
  ): Promise<PublicReviewDto> {
    // Verifies request existence (404) and customer ownership (403) via requests module boundary.
    const serviceRequest = await requestsService.getRequestById(
      input.requestId,
      customerUserId,
      'CUSTOMER'
    );

    const existing = await reviewsRepository.findByRequestId(serviceRequest.id);
    assertReviewCreationEligibility({
      requestStatus: serviceRequest.status,
      hasExistingReview: Boolean(existing),
    });

    try {
      const created = await reviewsRepository.create({
        requestId: serviceRequest.id,
        customerId: customerUserId,
        providerId: serviceRequest.providerId,
        rating: input.rating,
        comment: input.comment.trim(),
      });
      return toPublicReviewDto(created);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictError(
          'A review has already been submitted for this service request.'
        );
      }
      throw error;
    }
  },

  async listProviderReviews(
    providerId: string,
    query: ReviewsListQuery = { page: 1, limit: 10 }
  ): Promise<PaginatedResult<PublicReviewDto>> {
    await providersService.getPublicProviderById(providerId);
    const { skip, take } = getSkipTake(query.page, query.limit);
    const [reviews, total] = await reviewsRepository.findByProviderIdPaginated(
      providerId,
      skip,
      take
    );

    return {
      items: reviews.map(toPublicReviewDto),
      pagination: buildPaginationMeta(total, query.page, query.limit),
    };
  },

  async updateReview(
    reviewId: string,
    customerUserId: string,
    input: UpdateReviewInput
  ): Promise<PublicReviewDto> {
    const existing = await reviewsRepository.findById(reviewId);
    if (!existing) {
      throw new NotFoundError('Review was not found.');
    }

    assertReviewAuthorOwnership(existing.customerId, customerUserId);

    const updated = await reviewsRepository.updateById(reviewId, {
      ...(input.rating !== undefined ? { rating: input.rating } : {}),
      ...(input.comment !== undefined ? { comment: input.comment.trim() } : {}),
    });

    return toPublicReviewDto(updated);
  },

  async deleteReview(reviewId: string, customerUserId: string): Promise<void> {
    const existing = await reviewsRepository.findById(reviewId);
    if (!existing) {
      throw new NotFoundError('Review was not found.');
    }

    assertReviewAuthorOwnership(existing.customerId, customerUserId);
    await reviewsRepository.deleteById(reviewId);
  },
};
