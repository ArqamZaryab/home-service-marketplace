import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { TRIONN_EASE } from '../../../lib/motion';
import type { ServiceRequest, UpdatableRequestStatus } from '../../../types/request.types';
import { RequestCard } from './RequestCard';

export interface RequestCardListProps {
  requests: ServiceRequest[];
  viewerRole: 'CUSTOMER' | 'PROVIDER';
  updatingId: string | null;
  onUpdateStatus: (requestId: string, nextStatus: UpdatableRequestStatus) => Promise<void>;
  renderReviewSection?: (request: ServiceRequest) => ReactNode;
}

/**
 * Shared animated request list with AnimatePresence popLayout + Framer layout transitions
 * so filtering tabs and status updates smoothly reflow cards across rows.
 */
export function RequestCardList({
  requests,
  viewerRole,
  updatingId,
  onUpdateStatus,
  renderReviewSection,
}: RequestCardListProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="space-y-4">
      <AnimatePresence mode="popLayout" initial={false}>
        {requests.map((item) => (
          <motion.div
            key={item.id}
            layout={!prefersReducedMotion}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.28,
              ease: TRIONN_EASE,
            }}
          >
            <RequestCard
              request={item}
              viewerRole={viewerRole}
              isUpdating={updatingId === item.id}
              onUpdateStatus={onUpdateStatus}
              renderReviewSection={renderReviewSection}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
