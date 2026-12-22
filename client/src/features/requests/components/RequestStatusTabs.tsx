import { motion, useReducedMotion } from 'framer-motion';
import type { RequestStatus } from '../../../components/ui';
import { TRIONN_EASE } from '../../../lib/motion';
import type { ServiceRequest } from '../../../types/request.types';

export type RequestStatusTabValue = 'ALL' | RequestStatus;

export interface RequestStatusTabsProps {
  selected: RequestStatusTabValue;
  requests: ServiceRequest[];
  onSelect: (nextStatus: RequestStatusTabValue) => void;
}

const STATUS_TABS: Array<{ value: RequestStatusTabValue; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'DECLINED', label: 'Declined' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

/**
 * Scrollable pill filter bar with gliding layoutId highlight for request statuses.
 */
export function RequestStatusTabs({
  selected,
  requests,
  onSelect,
}: RequestStatusTabsProps) {
  const prefersReducedMotion = useReducedMotion();

  const getCount = (value: RequestStatusTabValue) =>
    value === 'ALL'
      ? requests.length
      : requests.filter((req) => req.status === value).length;

  return (
    <div
      role="group"
      aria-label="Filter requests by status"
      className="flex items-center gap-2 overflow-x-auto pb-1"
    >
      {STATUS_TABS.map((tab) => {
        const isActive = selected === tab.value;
        const count = getCount(tab.value);
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelect(tab.value)}
            className={`relative inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.02em] tabular-nums transition-colors duration-300 sm:min-h-[36px] ${
              isActive
                ? 'border-[#E8EE26] font-bold text-[#121413]'
                : 'border-white/15 bg-[#181B1A] text-[#D6D2CA] hover:border-[#E8EE26]/50 hover:text-[#F4EFE6]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="request-status-pill"
                transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: TRIONN_EASE }}
                className="absolute inset-0 rounded-full bg-[#E8EE26]"
              />
            )}
            <span className="relative z-10">{`${tab.label} (${count})`}</span>
          </button>
        );
      })}
    </div>
  );
}
