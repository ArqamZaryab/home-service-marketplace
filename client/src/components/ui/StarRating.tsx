import { Star } from 'lucide-react';

export interface StarRatingProps {
  rating: number | null;
  reviewCount?: number;
  className?: string;
}

/**
 * Displays a provider's average star rating and review count accessibly (NFR-09).
 */
export function StarRating({ rating, reviewCount = 0, className = '' }: StarRatingProps) {
  if (rating === null || reviewCount === 0) {
    return (
      <span className={`inline-flex items-center gap-1.5 text-xs text-[#475569] ${className}`.trim()}>
        <Star className="h-4 w-4 text-[#C89B3C]" aria-hidden="true" />
        <span>No reviews yet</span>
      </span>
    );
  }

  const roundedStars = Math.round(rating);

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium text-[#0F172A] ${className}`.trim()}
      aria-label={`Rated ${rating.toFixed(1)} out of 5 from ${reviewCount} review${reviewCount === 1 ? '' : 's'}`}
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3.5 w-3.5 ${
              star <= roundedStars
                ? 'fill-[#C89B3C] text-[#B5872B]'
                : 'text-[#D5DFEC]'
            }`}
          />
        ))}
      </span>
      <span>{rating.toFixed(1)}</span>
      <span className="text-[#475569]">
        ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
      </span>
    </span>
  );
}
