import { CheckCircle2, Clock, PauseCircle } from 'lucide-react';
import type { AvailabilityStatus } from '../../../types/provider.types';

export interface AvailabilityBadgeProps {
  status: AvailabilityStatus;
  className?: string;
}

const AVAILABILITY_META: Record<
  AvailabilityStatus,
  { label: string; classes: string; icon: typeof CheckCircle2 }
> = {
  AVAILABLE: {
    label: 'Available',
    classes: 'border-emerald-300 bg-[#D1FAE5]/80 text-[#064E3B]',
    icon: CheckCircle2,
  },
  BUSY: {
    label: 'Busy',
    classes: 'border-amber-300 bg-amber-50 text-amber-900',
    icon: Clock,
  },
  UNAVAILABLE: {
    label: 'Unavailable',
    classes: 'border-slate-300 bg-slate-100 text-slate-700',
    icon: PauseCircle,
  },
};

export function AvailabilityBadge({ status, className = '' }: AvailabilityBadgeProps) {
  const { label, classes, icon: Icon } = AVAILABILITY_META[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${classes} ${className}`.trim()}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
