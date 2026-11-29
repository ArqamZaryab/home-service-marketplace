import { useState } from 'react';
import { Button, ConfirmModal, StarRating } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import {
  createReview,
  deleteReview,
  updateReview,
} from '../../../services/reviews.api';
import type { ReviewSummary } from '../../../types/review.types';
import { ReviewFormModal } from './ReviewFormModal';

export interface RequestReviewActionProps {
  requestId: string;
  providerName: string;
  initialReview: ReviewSummary | null;
  onReviewChanged: (nextReview: ReviewSummary | null) => void;
  onError: (message: string) => void;
}

/**
 * Customer review controls for COMPLETED requests: Write, Edit, and Delete (via ConfirmModal).
 */
export function RequestReviewAction({
  requestId,
  providerName,
  initialReview,
  onReviewChanged,
  onError,
}: RequestReviewActionProps) {
  const { token } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSave = async (payload: { rating: number; comment: string }) => {
    if (!token) {
      throw new Error('Authentication is required.');
    }

    if (initialReview) {
      const res = await updateReview(token, initialReview.id, payload);
      const r = res.data.review;
      onReviewChanged({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      });
    } else {
      const res = await createReview(token, {
        requestId,
        ...payload,
      });
      const r = res.data.review;
      onReviewChanged({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!token || !initialReview) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteReview(token, initialReview.id);
      onReviewChanged(null);
      setIsDeleteOpen(false);
    } catch (error: unknown) {
      onError(
        error instanceof Error ? error.message : 'Unable to delete review right now.'
      );
      setIsDeleteOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="rounded-xl border border-emerald-200/80 bg-[#F8FAFC] p-4">
      {!initialReview ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-700">
            Job completed! Share a rating and review for <strong className="text-[#0F172A]">{providerName}</strong>.
          </p>
          <Button size="sm" onClick={() => setIsModalOpen(true)}>
            Write Review
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#064E3B]">Your Review:</span>
              <StarRating rating={initialReview.rating} reviewCount={1} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsModalOpen(true)}
              >
                Edit Review
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => setIsDeleteOpen(true)}
              >
                Delete Review
              </Button>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-700">{initialReview.comment}</p>
        </div>
      )}

      <ReviewFormModal
        isOpen={isModalOpen}
        providerName={providerName}
        initialReview={initialReview}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
      />

      <ConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Review?"
        description="This will permanently remove your rating and written review from this provider's profile."
        confirmLabel="Yes, Delete Review"
        cancelLabel="Keep Review"
        confirmVariant="danger"
        isConfirming={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </div>
  );
}
