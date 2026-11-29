import { Star } from 'lucide-react';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { Alert, Button } from '../../../components/ui';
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
  const commentId = useId();
  const isEditing = Boolean(initialReview);

  const [rating, setRating] = useState<number>(initialReview?.rating ?? 5);
  const [comment, setComment] = useState<string>(initialReview?.comment ?? '');
  const [commentError, setCommentError] = useState<string | undefined>(undefined);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setRating(initialReview?.rating ?? 5);
    setComment(initialReview?.comment ?? '');
    setCommentError(undefined);
    setServerError(null);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, initialReview, isSubmitting, onClose]);

  if (!isOpen) {
    return null;
  }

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-5 border-b border-slate-100 pb-4">
          <h2 id="review-modal-title" className="text-xl font-bold tracking-tight text-[#0F172A]">
            {isEditing ? 'Edit Review' : 'Write a Review'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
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
              Rating <span className="text-red-700" aria-hidden="true">*</span>
            </legend>
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2">
              {[1, 2, 3, 4, 5].map((star) => {
                const selected = star <= rating;
                return (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                    aria-pressed={rating === star}
                    onClick={() => setRating(star)}
                    className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#047857]"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        selected
                          ? 'fill-amber-400 text-amber-500'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-auto rounded-full bg-[#D1FAE5]/75 px-2.5 py-0.5 text-xs font-semibold text-[#064E3B]">
                {rating} / 5
              </span>
            </div>
          </fieldset>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={commentId} className="text-sm font-medium text-[#0F172A]">
              Written Review{' '}
              <span className="ml-1 text-red-700" aria-hidden="true">
                *
              </span>
            </label>
            <textarea
              id={commentId}
              name="comment"
              rows={4}
              placeholder="Describe the quality, punctuality, and professionalism of the service."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              aria-invalid={Boolean(commentError)}
              disabled={isSubmitting}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#0F172A] shadow-sm transition-all duration-200 placeholder:text-slate-400 focus:border-[#047857] focus:outline-none focus:ring-4 focus:ring-[#10B981]/20 ${
                commentError
                  ? 'border-red-600 focus:border-red-600 focus:ring-red-600/15'
                  : 'border-slate-300 bg-white hover:border-slate-400'
              }`}
            />
            {commentError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {commentError}
              </p>
            )}
          </div>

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
