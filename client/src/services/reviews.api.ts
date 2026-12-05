import type { PaginatedResponse, PaginationQuery } from '../types/pagination.types';
import type {
  CreateReviewPayload,
  PublicReview,
  UpdateReviewPayload,
} from '../types/review.types';
import { httpRequest, type ApiEnvelope } from './httpClient';

export function createReview(
  payload: CreateReviewPayload
): Promise<ApiEnvelope<{ review: PublicReview }>> {
  return httpRequest<{ review: PublicReview }>('/reviews', {
    method: 'POST',
    body: payload,
  });
}

export function fetchProviderReviews(
  providerId: string,
  query: PaginationQuery = {}
): Promise<ApiEnvelope<PaginatedResponse<PublicReview>>> {
  const params = new URLSearchParams();
  if (query.page !== undefined) {
    params.set('page', String(query.page));
  }
  if (query.limit !== undefined) {
    params.set('limit', String(query.limit));
  }

  const qs = params.toString();
  return httpRequest<PaginatedResponse<PublicReview>>(
    qs
      ? `/providers/${encodeURIComponent(providerId)}/reviews?${qs}`
      : `/providers/${encodeURIComponent(providerId)}/reviews`
  );
}

export function updateReview(
  reviewId: string,
  payload: UpdateReviewPayload
): Promise<ApiEnvelope<{ review: PublicReview }>> {
  return httpRequest<{ review: PublicReview }>(
    `/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: 'PATCH',
      body: payload,
    }
  );
}

export function deleteReview(
  reviewId: string
): Promise<ApiEnvelope<null>> {
  return httpRequest<null>(`/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'DELETE',
  });
}
