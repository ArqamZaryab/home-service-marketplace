import { Avatar, Card, StarRating } from '../../../components/ui';
import type { PublicReview } from '../../../types/review.types';
import { formatDateTime } from '../../../utils/formatters';

export interface ReviewCardProps {
  review: PublicReview;
}

export function ReviewCard({ review }: ReviewCardProps) {
  return (
    <Card className="space-y-3 p-5 transition-colors hover:border-[#1B365D]/35">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <Avatar name={review.customer.name} size="sm" />
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">{review.customer.name}</p>
            <p className="text-xs text-[#475569]">{formatDateTime(review.createdAt)}</p>
          </div>
        </div>
        <StarRating rating={review.rating} reviewCount={1} />
      </div>
      <p className="text-sm leading-relaxed text-[#475569]">{review.comment}</p>
    </Card>
  );
}
