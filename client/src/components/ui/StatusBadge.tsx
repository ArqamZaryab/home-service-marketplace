import { Ban, Check, CheckCircle2, Clock, X } from 'lucide-react';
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
  classes: string;
  icon?: typeof Clock;
  dotClass?: string;
}

const STATUS_META: Record<StatusBadgeStatus, StatusBadgeMeta> = {
  PENDING: {
    label: 'Pending',
    classes: 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]',
    icon: Clock,
  },
  ACCEPTED: {
    label: 'Accepted',
    classes: 'border-[#C6DFD1] bg-[#EAF3EE] text-[#1B4D36]',
    icon: Check,
  },
  COMPLETED: {
    label: 'Completed',
    classes: 'border-[#C6DFD1] bg-[#EAF3EE] text-[#1B4D36]',
    icon: CheckCircle2,
  },
  DECLINED: {
    label: 'Declined',
    classes: 'border-[#FECACA] bg-[#FEE2E2] text-[#991B1B]',
    icon: X,
  },
  CANCELLED: {
    label: 'Cancelled',
    classes: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]',
    icon: Ban,
  },
  AVAILABLE: {
    label: 'Available',
    classes: 'border-[#C6DFD1] bg-[#EAF3EE] text-[#1B4D36]',
    dotClass: 'bg-[#1B4D36]',
  },
  BUSY: {
    label: 'Busy',
    classes: 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]',
    dotClass: 'bg-[#92400E]',
  },
  UNAVAILABLE: {
    label: 'Unavailable',
    classes: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]',
    dotClass: 'bg-[#64748B]',
  },
  ACTIVE: {
    label: 'Active',
    classes: 'border-[#C6DFD1] bg-[#EAF3EE] text-[#1B4D36]',
    dotClass: 'bg-[#1B4D36]',
  },
  Active: {
    label: 'Active',
    classes: 'border-[#C6DFD1] bg-[#EAF3EE] text-[#1B4D36]',
    dotClass: 'bg-[#1B4D36]',
  },
  INACTIVE: {
    label: 'Inactive',
    classes: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]',
    dotClass: 'bg-[#64748B]',
  },
  Inactive: {
    label: 'Inactive',
    classes: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]',
    dotClass: 'bg-[#64748B]',
  },
};

/**
 * Unified semantic pill badge for request workflow, provider availability, and moderation statuses.
 */
export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.classes} ${className}`.trim()}
    >
      {Icon ? (
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass ?? 'bg-current'}`}
          aria-hidden="true"
        />
      )}
      <span>{meta.label}</span>
    </span>
  );
}
