import { useEffect, useState } from 'react';
import { Alert, Card, Spinner } from '../../../components/ui';
import { fetchProviderReviews } from '../../../services/reviews.api';
import type { PublicReview } from '../../../types/review.types';
import { ReviewCard } from './ReviewCard';

export interface ReviewListProps {
  providerId: string;
}

export function ReviewList({ providerId }: ReviewListProps) {
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage(null);

    fetchProviderReviews(providerId)
      .then((res) => {
        if (active) {
          setReviews(Array.isArray(res?.data?.reviews) ? res.data.reviews : []);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Unable to load customer reviews.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [providerId]);

  return (
    <section aria-labelledby="provider-reviews-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 id="provider-reviews-heading" className="text-lg font-bold tracking-tight text-[#0F172A]">
          Customer Reviews
        </h2>
        {!isLoading && !errorMessage && (
          <span className="rounded-full bg-[#D1FAE5]/70 px-3 py-0.5 text-xs font-semibold text-[#064E3B]">
            {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
          </span>
        )}
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 py-4 text-sm text-slate-600">
          <Spinner size="sm" label="Loading reviews" />
          <span>Loading customer reviews...</span>
        </div>
      )}

      {!isLoading && errorMessage && (
        <Alert variant="error" title="Could Not Load Reviews">
          {errorMessage}
        </Alert>
      )}

      {!isLoading && !errorMessage && reviews.length === 0 && (
        <Card className="py-8 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">No reviews yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Verified reviews appear here once customers complete a service with this provider.
          </p>
        </Card>
      )}

      {!isLoading && !errorMessage && reviews.length > 0 && (
        <div className="space-y-3">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}
    </section>
  );
}
