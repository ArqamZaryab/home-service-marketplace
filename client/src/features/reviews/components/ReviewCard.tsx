import { Avatar, Card, StarRating } from '../../../components/ui';
import type { PublicReview } from '../../../types/review.types';
import { formatDateTime } from '../../../utils/formatters';

export interface ReviewCardProps {
  review: PublicReview;
}

export function ReviewCard({ review }: ReviewCardProps) {
  return (
    <Card className="space-y-3 p-5 hover:border-white/25">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <Avatar name={review.customer.name} size="sm" />
          <div>
            <p className="font-display text-sm font-medium tracking-[-0.02em] text-[#FFFFFF]">
              {review.customer.name}
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#9A9A9A]">
              {formatDateTime(review.createdAt)}
            </p>
          </div>
        </div>
        <StarRating rating={review.rating} reviewCount={1} />
      </div>
      <p className="text-sm leading-relaxed text-[#D8D8D8]">{review.comment}</p>
    </Card>
  );
}
