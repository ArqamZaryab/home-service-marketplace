import type { AvailabilityStatus } from '../../types/provider.types';

export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'COMPLETED' | 'CANCELLED';
export type ModerationStatus = 'ACTIVE' | 'INACTIVE' | 'Active' | 'Inactive';
export type StatusBadgeStatus = RequestStatus | AvailabilityStatus | ModerationStatus;

export interface StatusBadgeProps {
  status: StatusBadgeStatus;
  className?: string;
}

interface StatusBadgeMeta {
  label: string;
  dotColorClass: string;
  pulse?: boolean;
}

const STATUS_META: Record<StatusBadgeStatus, StatusBadgeMeta> = {
  PENDING: {
    label: 'Pending',
    dotColorClass: 'bg-[#F59E0B]',
  },
  ACCEPTED: {
    label: 'Accepted',
    dotColorClass: 'bg-[#22C55E]',
  },
  COMPLETED: {
    label: 'Completed',
    dotColorClass: 'bg-[#22C55E]',
  },
  DECLINED: {
    label: 'Declined',
    dotColorClass: 'bg-[#EF4444]',
  },
  CANCELLED: {
    label: 'Cancelled',
    dotColorClass: 'bg-[#EF4444]',
  },
  AVAILABLE: {
    label: 'Available',
    dotColorClass: 'bg-[#22C55E]',
    pulse: true,
  },
  BUSY: {
    label: 'Busy',
    dotColorClass: 'bg-[#F59E0B]',
  },
  UNAVAILABLE: {
    label: 'Unavailable',
    dotColorClass: 'bg-[#EF4444]',
  },
  ACTIVE: {
    label: 'Active',
    dotColorClass: 'bg-[#22C55E]',
  },
  Active: {
    label: 'Active',
    dotColorClass: 'bg-[#22C55E]',
  },
  INACTIVE: {
    label: 'Inactive',
    dotColorClass: 'bg-[#EF4444]',
  },
  Inactive: {
    label: 'Inactive',
    dotColorClass: 'bg-[#EF4444]',
  },
};

/**
 * Monochrome Martian Mono status pill with a minimal 6px semantic indicator dot.
 */
export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const meta = STATUS_META[status];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-[#434343]/80 bg-[#141414] px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[-0.04em] text-[#D8D8D8] ${className}`.trim()}
    >
      <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
        {meta.pulse && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 motion-reduce:hidden ${meta.dotColorClass}`}
          />
        )}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${meta.dotColorClass}`} />
      </span>
      <span>{meta.label}</span>
    </span>
  );
}
