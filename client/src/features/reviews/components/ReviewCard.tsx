import { Card, StarRating } from '../../../components/ui';
import type { PublicReview } from '../../../types/review.types';
import { formatDateTime } from '../../../utils/formatters';

export interface ReviewCardProps {
  review: PublicReview;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const initial = review.customer.name.trim().charAt(0).toUpperCase() || 'C';

  return (
    <Card className="space-y-3 p-5 transition-colors hover:border-emerald-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#D1FAE5] text-sm font-bold text-[#064E3B]"
          >
            {initial}
          </span>
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">{review.customer.name}</p>
            <p className="text-xs text-slate-500">{formatDateTime(review.createdAt)}</p>
          </div>
        </div>
        <StarRating rating={review.rating} reviewCount={1} />
      </div>
      <p className="text-sm leading-relaxed text-slate-700">{review.comment}</p>
    </Card>
  );
}
