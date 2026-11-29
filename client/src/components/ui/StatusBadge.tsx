import { Ban, Check, CheckCircle2, Clock, X } from 'lucide-react';

export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'COMPLETED' | 'CANCELLED';

export interface StatusBadgeProps {
  status: RequestStatus;
  className?: string;
}

const STATUS_META: Record<
  RequestStatus,
  { label: string; classes: string; icon: typeof Clock }
> = {
  PENDING: {
    label: 'Pending',
    classes: 'border-amber-300 bg-amber-50 text-amber-900',
    icon: Clock,
  },
  ACCEPTED: {
    label: 'Accepted',
    classes: 'border-blue-300 bg-blue-50 text-blue-900',
    icon: Check,
  },
  DECLINED: {
    label: 'Declined',
    classes: 'border-red-300 bg-red-50 text-red-900',
    icon: X,
  },
  COMPLETED: {
    label: 'Completed',
    classes: 'border-emerald-300 bg-emerald-50 text-emerald-900',
    icon: CheckCircle2,
  },
  CANCELLED: {
    label: 'Cancelled',
    classes: 'border-slate-300 bg-slate-100 text-slate-800',
    icon: Ban,
  },
};

/**
 * Displays request status using an icon, explicit text label, and accessible contrast (NFR-09).
 */
export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const { label, classes, icon: Icon } = STATUS_META[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${classes} ${className}`.trim()}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
