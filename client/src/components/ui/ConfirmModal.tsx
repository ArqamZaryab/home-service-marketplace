import { motion, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { TRIONN_FAST_TRANSITION } from '../../lib/motion';
import { Button } from './Button';
import { HoldToConfirmButton } from './HoldToConfirmButton';

export interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: 'primary' | 'danger';
  isConfirming?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Accessible confirmation modal guarding destructive user actions (FR-12).
 */
export function ConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'danger',
  isConfirming = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useFocusTrap({
    isOpen,
    isLocked: isConfirming,
    onEscape: onCancel,
    containerRef: dialogRef,
  });

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040508]/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-description"
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={TRIONN_FAST_TRANSITION}
        className="w-full max-w-md rounded-[7px] border border-white/15 bg-[#141414] p-6 focus:outline-none"
      >
        <h2
          id="confirm-modal-title"
          className="font-display text-xl font-medium tracking-[-0.04em] text-[#FFFFFF]"
        >
          {title}
        </h2>
        <p id="confirm-modal-description" className="mt-2 text-sm leading-relaxed text-[#D8D8D8]">
          {description}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onCancel} disabled={isConfirming}>
            {cancelLabel}
          </Button>
          <HoldToConfirmButton
            label={`Hold · ${confirmLabel}`}
            completedLabel="Confirmed"
            ariaLabel={confirmLabel}
            confirmVariant={confirmVariant === 'danger' ? 'danger' : 'monochrome'}
            isLoading={isConfirming}
            onConfirm={onConfirm}
          />
        </div>
      </motion.div>
    </div>
  );
}
