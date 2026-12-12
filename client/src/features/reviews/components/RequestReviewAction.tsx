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
  const { isAuthenticated } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSave = async (payload: { rating: number; comment: string }) => {
    if (!isAuthenticated) {
      throw new Error('Authentication is required.');
    }

    if (initialReview) {
      const res = await updateReview(initialReview.id, payload);
      const r = res.data.review;
      onReviewChanged({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      });
    } else {
      const res = await createReview({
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
    if (!isAuthenticated || !initialReview) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteReview(initialReview.id);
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
    <div className="rounded-[7px] border border-[#434343]/60 bg-[#0C0C0C] p-4">
      {!initialReview ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#D8D8D8]">
            Job completed! Share a rating and review for <strong className="text-[#FFFFFF]">{providerName}</strong>.
          </p>
          <Button size="sm" onClick={() => setIsModalOpen(true)}>
            Write Review
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#9A9A9A]">
                Your Review:
              </span>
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
          <p className="text-xs leading-relaxed text-[#D8D8D8]">{initialReview.comment}</p>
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
