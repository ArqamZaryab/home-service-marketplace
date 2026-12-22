import { Avatar, Card, StarRating } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import type { PublicReview } from '../../../types/review.types';
import { formatDateTime } from '../../../utils/formatters';

export interface ReviewCardProps {
  review: PublicReview;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const { user } = useAuth();
  const isOwnReview = Boolean(user && user.id === review.customer.id);

  return (
    <Card
      data-testid={isOwnReview ? 'review-card-own' : 'review-card'}
      className={`space-y-3 p-5 ${
        isOwnReview
          ? 'border-[#E8EE26]/50 bg-[#E8EE26]/[0.04] hover:border-[#E8EE26]/80'
          : 'hover:border-white/25'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <Avatar name={review.customer.name} size="sm" activeRing={isOwnReview} />
          <div>
            <div className="flex items-center gap-2">
              <p className="font-display text-sm font-medium tracking-[-0.02em] text-[#F4EFE6]">
                {review.customer.name}
              </p>
              {isOwnReview && (
                <span className="rounded-full bg-[#E8EE26] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.06em] text-[#121413]">
                  YOU
                </span>
              )}
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#A8A39A]">
              {formatDateTime(review.createdAt)}
            </p>
          </div>
        </div>
        <StarRating rating={review.rating} reviewCount={1} />
      </div>
      <p className="text-sm leading-relaxed text-[#D6D2CA]">{review.comment}</p>
    </Card>
  );
}
