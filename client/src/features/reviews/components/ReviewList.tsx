import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pagination } from '../../../components/Pagination';
import { Alert, Card, EmptyState, Skeleton } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { fetchProviderReviews } from '../../../services/reviews.api';
import type { PaginationMeta } from '../../../types/pagination.types';
import type { PublicReview } from '../../../types/review.types';
import { ReviewCard } from './ReviewCard';

export interface ReviewListProps {
  providerId: string;
}

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

export function ReviewList({ providerId }: ReviewListProps) {
  const { user, isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [providerId]);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage(null);

    fetchProviderReviews(providerId, page > 1 ? { page } : {})
      .then((res) => {
        if (!active) {
          return;
        }
        const items = Array.isArray(res?.data?.items) ? res.data.items : [];
        const meta = res?.data?.pagination ?? {
          page,
          limit: 10,
          total: items.length,
          totalPages: items.length > 0 ? 1 : 0,
          hasNextPage: false,
          hasPrevPage: page > 1,
        };

        if (items.length === 0 && page > 1) {
          setPage((prev) => Math.max(1, prev - 1));
          return;
        }

        setReviews(items);
        setPagination(meta);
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
  }, [providerId, page]);

  return (
    <Card className="p-6">
      <section aria-labelledby="provider-reviews-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#434343]/50 pb-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="provider-reviews-heading"
              className="font-display text-xl font-medium tracking-[-0.04em] text-[#FFFFFF]"
            >
              Customer Reviews
            </h2>
            {!isLoading && !errorMessage && (
              <span className="rounded-full border border-[#434343]/70 bg-[#0C0C0C] px-3 py-0.5 font-mono text-[11px] uppercase tracking-[-0.04em] tabular-nums text-[#D8D8D8]">
                {pagination.total} {pagination.total === 1 ? 'review' : 'reviews'}
              </span>
            )}
          </div>

          {isAuthenticated && user?.role === 'CUSTOMER' && (
            <Link
              to="/requests"
              className="inline-flex min-h-[44px] items-center rounded-full border border-white/20 bg-[#0C0C0C] px-4 py-1.5 font-mono text-xs uppercase tracking-[-0.04em] text-[#FFFFFF] transition-colors hover:border-white/40 hover:bg-[#1A1A1A] sm:min-h-[34px]"
            >
              Write a Review
            </Link>
          )}
        </div>

        {isLoading && (
          <div role="status" aria-live="polite" className="space-y-3 py-2">
            <span className="sr-only">Loading customer reviews...</span>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        )}

        {!isLoading && errorMessage && (
          <Alert variant="error" title="Could Not Load Reviews">
            {errorMessage}
          </Alert>
        )}

        {!isLoading && !errorMessage && reviews.length === 0 && (
          <EmptyState
            icon={<Star className="h-6 w-6" />}
            title="No reviews yet"
            description="Verified reviews appear here once homeowners complete a service with this specialist."
          />
        )}

        {!isLoading && !errorMessage && reviews.length > 0 && (
          <div className="space-y-3">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              isLoading={isLoading}
            />
          </div>
        )}
      </section>
    </Card>
  );
}
