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
    classes: 'border-[#C6DFD1] bg-[#EAF3EE] text-[#1B4D36]',
    icon: CheckCircle2,
  },
  BUSY: {
    label: 'Busy',
    classes: 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]',
    icon: Clock,
  },
  UNAVAILABLE: {
    label: 'Unavailable',
    classes: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]',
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
