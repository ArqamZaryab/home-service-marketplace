import { Star } from 'lucide-react';

export interface StarRatingProps {
  rating: number | null;
  reviewCount?: number;
  className?: string;
}

/**
 * Monochrome editorial star rating summary with Martian Mono score metadata (NFR-09).
 */
export function StarRating({ rating, reviewCount = 0, className = '' }: StarRatingProps) {
  if (rating === null || reviewCount === 0) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[-0.04em] text-[#9A9A9A] ${className}`.trim()}
      >
        <Star className="h-3.5 w-3.5 text-[#434343]" aria-hidden="true" />
        <span>No reviews yet</span>
      </span>
    );
  }

  const roundedStars = Math.round(rating);

  return (
    <span
      className={`inline-flex items-center gap-2 font-mono text-xs tracking-[-0.04em] text-[#FFFFFF] ${className}`.trim()}
      aria-label={`Rated ${rating.toFixed(1)} out of 5 from ${reviewCount} review${reviewCount === 1 ? '' : 's'}`}
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3.5 w-3.5 ${
              star <= roundedStars
                ? 'fill-[#FFFFFF] text-[#FFFFFF]'
                : 'text-[#434343]'
            }`}
          />
        ))}
      </span>
      <span className="font-semibold tabular-nums text-[#FFFFFF]">{rating.toFixed(1)}</span>
      <span className="text-[#9A9A9A]">
        ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
      </span>
    </span>
  );
}
