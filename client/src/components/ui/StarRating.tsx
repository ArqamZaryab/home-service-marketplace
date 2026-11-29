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
      <span className={`inline-flex items-center gap-1.5 text-xs text-slate-600 ${className}`.trim()}>
        <Star className="h-4 w-4 text-slate-400" aria-hidden="true" />
        <span>No reviews yet</span>
      </span>
    );
  }

  const roundedStars = Math.round(rating);

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium text-slate-800 ${className}`.trim()}
      aria-label={`Rated ${rating.toFixed(1)} out of 5 from ${reviewCount} review${reviewCount === 1 ? '' : 's'}`}
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3.5 w-3.5 ${
              star <= roundedStars
                ? 'fill-amber-400 text-amber-500'
                : 'text-slate-300'
            }`}
          />
        ))}
      </span>
      <span>{rating.toFixed(1)}</span>
      <span className="text-slate-500">
        ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
      </span>
    </span>
  );
}
