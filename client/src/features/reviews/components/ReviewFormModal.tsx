import { motion, useReducedMotion } from 'framer-motion';
import { Star } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Textarea } from '../../../components/Textarea';
import { Alert, Button } from '../../../components/ui';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import { TRIONN_FAST_TRANSITION } from '../../../lib/motion';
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
 * Monochrome modal for submitting or editing a verified review on a COMPLETED service request (FR-09, FR-12).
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
  const prefersReducedMotion = useReducedMotion();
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040508]/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={TRIONN_FAST_TRANSITION}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[7px] border border-white/15 bg-[#141414] p-6 focus:outline-none"
      >
        <div className="mb-5 border-b border-[#434343]/50 pb-4">
          <h2
            id="review-modal-title"
            className="font-display text-2xl font-medium tracking-[-0.04em] text-[#FFFFFF]"
          >
            {isEditing ? 'Edit Review' : 'Write a Review'}
          </h2>
          <p className="mt-1 text-sm text-[#D8D8D8]">
            Share your experience with <strong className="text-[#FFFFFF]">{providerName}</strong>.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError && (
            <Alert variant="error" title="Unable to Save Review">
              {serverError}
            </Alert>
          )}

          <fieldset className="space-y-2" disabled={isSubmitting}>
            <legend className="font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#D8D8D8]">
              Rating <span className="text-[#EF4444]" aria-hidden="true">*</span>
            </legend>
            <div
              role="radiogroup"
              aria-label="Service rating"
              className="flex flex-wrap items-center gap-1 rounded-[7px] border border-[#434343]/70 bg-[#0C0C0C] px-3 py-2"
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
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full transition-transform duration-200 hover:scale-110 active:scale-95 motion-reduce:transform-none focus-visible:outline-2 focus-visible:outline-[#FFFFFF]"
                  >
                    <Star
                      className={`h-6 w-6 transition-colors duration-200 ${
                        selected
                          ? 'fill-[#FFFFFF] text-[#FFFFFF]'
                          : 'text-[#434343]'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-auto rounded-full border border-[#434343]/70 bg-[#141414] px-2.5 py-0.5 font-mono text-xs font-medium text-[#FFFFFF]">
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
      </motion.div>
    </div>
  );
}
