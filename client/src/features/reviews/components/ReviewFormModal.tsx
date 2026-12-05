import { Star } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Textarea } from '../../../components/Textarea';
import { Alert, Button } from '../../../components/ui';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import { ApiClientError } from '../../../services/httpClient';
import type { ReviewSummary } from '../../../types/review.types';

export interface ReviewFormModalProps {
  isOpen: boolean;
  providerName: string;
  initialReview?: ReviewSummary | null;
  onClose: () => void;
  onSubmit: (payload: { rating: number; comment: string }) => Promise<void>;
}

/**
 * Modal for submitting or editing a verified review on a COMPLETED service request (FR-09, FR-12).
 */
export function ReviewFormModal({
  isOpen,
  providerName,
  initialReview,
  onClose,
  onSubmit,
}: ReviewFormModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const starRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isEditing = Boolean(initialReview);

  const [rating, setRating] = useState<number>(initialReview?.rating ?? 5);
  const [comment, setComment] = useState<string>(initialReview?.comment ?? '');
  const [commentError, setCommentError] = useState<string | undefined>(undefined);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useFocusTrap({
    isOpen,
    isLocked: isSubmitting,
    onEscape: onClose,
    containerRef: dialogRef,
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setRating(initialReview?.rating ?? 5);
    setComment(initialReview?.comment ?? '');
    setCommentError(undefined);
    setServerError(null);
  }, [isOpen, initialReview]);

  if (!isOpen) {
    return null;
  }

  const selectAndFocusStar = (nextStar: number) => {
    setRating(nextStar);
    starRefs.current[nextStar - 1]?.focus();
  };

  const handleStarKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentStar: number) => {
    if (isSubmitting) {
      return;
    }

    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      selectAndFocusStar(Math.min(5, currentStar + 1));
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      selectAndFocusStar(Math.max(1, currentStar - 1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      selectAndFocusStar(1);
    } else if (event.key === 'End') {
      event.preventDefault();
      selectAndFocusStar(5);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    const trimmedComment = comment.trim();
    if (trimmedComment.length < 5) {
      setCommentError('Review comment must be at least 5 characters.');
      return;
    }

    setCommentError(undefined);
    setIsSubmitting(true);

    try {
      await onSubmit({
        rating,
        comment: trimmedComment,
      });
      onClose();
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        const commentField = error.errors?.find((item) => item.field === 'comment');
        if (commentField) {
          setCommentError(commentField.message);
        }
        setServerError(error.message);
      } else {
        setServerError('Unable to save your review right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStar = rating >= 1 && rating <= 5 ? rating : 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1626]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#E5E3DC] bg-white p-6 shadow-2xl focus:outline-none"
      >
        <div className="mb-5 border-b border-[#E5E3DC] pb-4">
          <h2 id="review-modal-title" className="font-serif-display text-xl font-bold tracking-tight text-[#0F172A]">
            {isEditing ? 'Edit Review' : 'Write a Review'}
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Share your experience with <strong className="text-[#0F172A]">{providerName}</strong>.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError && (
            <Alert variant="error" title="Unable to Save Review">
              {serverError}
            </Alert>
          )}

          <fieldset className="space-y-2" disabled={isSubmitting}>
            <legend className="text-sm font-medium text-[#0F172A]">
              Rating <span className="text-[#991B1B]" aria-hidden="true">*</span>
            </legend>
            <div
              role="radiogroup"
              aria-label="Service rating"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[#D5DFEC] bg-[#FAF9F6] px-3 py-2"
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const selected = star <= rating;
                const checked = rating === star;
                return (
                  <button
                    key={star}
                    ref={(el) => {
                      starRefs.current[star - 1] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                    aria-checked={checked}
                    tabIndex={activeStar === star ? 0 : -1}
                    onClick={() => setRating(star)}
                    onKeyDown={(e) => handleStarKeyDown(e, star)}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#1B365D]"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        selected
                          ? 'fill-[#C89B3C] text-[#B5872B]'
                          : 'text-[#CBD5E1]'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-auto rounded-full bg-[#EBF0F6] px-2.5 py-0.5 text-xs font-semibold text-[#0F1E33]">
                {rating} / 5
              </span>
            </div>
          </fieldset>

          <Textarea
            label="Written Review"
            name="comment"
            rows={4}
            placeholder="Describe the quality, punctuality, and professionalism of the service."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            error={commentError}
            required
            disabled={isSubmitting}
          />

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {isEditing ? 'Update Review' : 'Submit Review'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
