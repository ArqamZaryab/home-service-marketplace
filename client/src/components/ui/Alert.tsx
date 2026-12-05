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

const LIGHT_ALERT_STYLES: Record<
  AlertVariant,
  { container: string; icon: typeof Info; iconLabel: string }
> = {
  info: {
    container: 'border-[#D5DFEC] bg-[#EBF0F6] text-[#0F1E33]',
    icon: Info,
    iconLabel: 'Information',
  },
  success: {
    container: 'border-[#C6DFD1] bg-[#EAF3EE] text-[#1B4D36]',
    icon: CheckCircle2,
    iconLabel: 'Success',
  },
  warning: {
    container: 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]',
    icon: AlertCircle,
    iconLabel: 'Warning',
  },
  error: {
    container: 'border-[#FECACA] bg-[#FEE2E2] text-[#991B1B]',
    icon: XCircle,
    iconLabel: 'Error',
  },
};

const DARK_ALERT_STYLES: Record<AlertVariant, string> = {
  info: 'border-[#C89B3C]/35 bg-[#0B1626]/80 text-[#FAF9F6]',
  success: 'border-[#86EFAC]/35 bg-[#143326] text-[#F0FDF4]',
  warning: 'border-[#C89B3C]/50 bg-[#2A2010] text-[#FEF3C7]',
  error: 'border-[#FCA5A5]/40 bg-[#3B1219] text-[#FEE2E2]',
};

export function Alert({
  variant = 'info',
  title,
  children,
  className = '',
  surface = 'light',
}: AlertProps) {
  const { container: lightContainer, icon: Icon, iconLabel } = LIGHT_ALERT_STYLES[variant];
  const container = surface === 'dark' ? DARK_ALERT_STYLES[variant] : lightContainer;
  const role = variant === 'error' || variant === 'warning' ? 'alert' : 'status';

  return (
    <div
      role={role}
      className={`flex items-start gap-3 rounded-lg border p-3.5 text-sm ${container} ${className}`.trim()}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-label={iconLabel} />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? 'mt-0.5' : ''}>{children}</div>
      </div>
    </div>
  );
}
