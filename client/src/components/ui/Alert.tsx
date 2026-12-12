import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
  surface?: 'light' | 'dark';
}

const ALERT_STYLES: Record<
  AlertVariant,
  { container: string; iconClass: string; icon: typeof Info; iconLabel: string }
> = {
  info: {
    container: 'border-white/15 bg-[#141414] text-[#D8D8D8]',
    iconClass: 'text-[#FFFFFF]',
    icon: Info,
    iconLabel: 'Information',
  },
  success: {
    container: 'border-[#22C55E]/35 bg-[#111914] text-[#E5F7EB]',
    iconClass: 'text-[#22C55E]',
    icon: CheckCircle2,
    iconLabel: 'Success',
  },
  warning: {
    container: 'border-[#F59E0B]/40 bg-[#1B160C] text-[#FEF3C7]',
    iconClass: 'text-[#F59E0B]',
    icon: AlertCircle,
    iconLabel: 'Warning',
  },
  error: {
    container: 'border-[#EF4444]/45 bg-[#1D1011] text-[#FEE2E2]',
    iconClass: 'text-[#EF4444]',
    icon: XCircle,
    iconLabel: 'Error',
  },
};

export function Alert({
  variant = 'info',
  title,
  children,
  className = '',
  surface: _surface = 'dark',
}: AlertProps) {
  const { container, iconClass, icon: Icon, iconLabel } = ALERT_STYLES[variant];
  const role = variant === 'error' || variant === 'warning' ? 'alert' : 'status';

  return (
    <div
      role={role}
      className={`flex items-start gap-3 rounded-[7px] border p-3.5 text-sm ${container} ${className}`.trim()}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconClass}`} aria-label={iconLabel} />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold text-[#FFFFFF]">{title}</p>}
        <div className={title ? 'mt-0.5' : ''}>{children}</div>
      </div>
    </div>
  );
}
