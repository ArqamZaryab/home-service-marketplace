import { useState } from 'react';
import {
  Button,
  ConfirmModal,
  HoldToConfirmButton,
  type RequestStatus,
} from '../../../components/ui';
import type { UpdatableRequestStatus } from '../../../types/request.types';

export interface RequestActionButtonsProps {
  role: 'CUSTOMER' | 'PROVIDER';
  status: RequestStatus;
  isUpdating?: boolean;
  onUpdateStatus: (nextStatus: UpdatableRequestStatus) => Promise<void>;
}

/**
 * Role-scoped status transition controls with Signal Volt HoldToConfirmButton
 * for high-stakes job transitions (Accept Job, Mark Complete) and ConfirmModal
 * guards on destructive actions (FR-12).
 */
export function RequestActionButtons({
  role,
  status,
  isUpdating = false,
  onUpdateStatus,
}: RequestActionButtonsProps) {
  const [pendingDestructiveAction, setPendingDestructiveAction] = useState<
    'CANCELLED' | 'DECLINED' | null
  >(null);

  const handleConfirmDestructive = async () => {
    if (!pendingDestructiveAction) {
      return;
    }
    const target = pendingDestructiveAction;
    try {
      await onUpdateStatus(target);
    } finally {
      setPendingDestructiveAction(null);
    }
  };

  if (role === 'CUSTOMER') {
    if (status !== 'PENDING' && status !== 'ACCEPTED') {
      return null;
    }

    return (
      <>
        <Button
          variant="danger"
          size="sm"
          isLoading={isUpdating}
          onClick={() => setPendingDestructiveAction('CANCELLED')}
        >
          Cancel Request
        </Button>

        <ConfirmModal
          isOpen={pendingDestructiveAction === 'CANCELLED'}
          title="Cancel Service Request?"
          description="This will cancel your service request and notify the provider. This action cannot be undone."
          confirmLabel="Yes, Cancel Request"
          cancelLabel="Keep Request"
          confirmVariant="danger"
          isConfirming={isUpdating}
          onConfirm={() => void handleConfirmDestructive()}
          onCancel={() => setPendingDestructiveAction(null)}
        />
      </>
    );
  }

  // PROVIDER actions
  if (status === 'PENDING') {
    return (
      <>
        <div className="flex flex-wrap items-center gap-2">
          <HoldToConfirmButton
            label="Hold · Accept Job"
            completedLabel="Job Accepted"
            ariaLabel="Accept Request"
            confirmVariant="volt"
            isLoading={isUpdating}
            className="min-h-[40px] min-w-[180px] px-4 py-2"
            onConfirm={() => onUpdateStatus('ACCEPTED')}
          />
          <Button
            variant="danger"
            size="sm"
            disabled={isUpdating}
            onClick={() => setPendingDestructiveAction('DECLINED')}
          >
            Decline
          </Button>
        </div>

        <ConfirmModal
          isOpen={pendingDestructiveAction === 'DECLINED'}
          title="Decline Service Request?"
          description="Are you sure you want to decline this customer request? This cannot be reversed."
          confirmLabel="Yes, Decline Request"
          cancelLabel="Back"
          confirmVariant="danger"
          isConfirming={isUpdating}
          onConfirm={() => void handleConfirmDestructive()}
          onCancel={() => setPendingDestructiveAction(null)}
        />
      </>
    );
  }

  if (status === 'ACCEPTED') {
    return (
      <HoldToConfirmButton
        label="Hold · Mark Complete"
        completedLabel="Completed"
        ariaLabel="Mark Completed"
        confirmVariant="volt"
        isLoading={isUpdating}
        className="min-h-[40px] min-w-[190px] px-4 py-2"
        onConfirm={() => onUpdateStatus('COMPLETED')}
      />
    );
  }

  return null;
}
