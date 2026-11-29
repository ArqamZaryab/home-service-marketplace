import type {
  CreateReviewPayload,
  PublicReview,
  UpdateReviewPayload,
} from '../types/review.types';
import { httpRequest, type ApiEnvelope } from './httpClient';

export function createReview(
  token: string,
  payload: CreateReviewPayload
): Promise<ApiEnvelope<{ review: PublicReview }>> {
  return httpRequest<{ review: PublicReview }>('/reviews', {
    method: 'POST',
    token,
    body: payload,
  });
}

export function fetchProviderReviews(
  providerId: string
): Promise<ApiEnvelope<{ reviews: PublicReview[] }>> {
  return httpRequest<{ reviews: PublicReview[] }>(
    `/providers/${encodeURIComponent(providerId)}/reviews`
  );
}

export function updateReview(
  token: string,
  reviewId: string,
  payload: UpdateReviewPayload
): Promise<ApiEnvelope<{ review: PublicReview }>> {
  return httpRequest<{ review: PublicReview }>(
    `/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: 'PATCH',
      token,
      body: payload,
    }
  );
}

export function deleteReview(
  token: string,
  reviewId: string
): Promise<ApiEnvelope<null>> {
  return httpRequest<null>(`/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'DELETE',
    token,
  });
}
