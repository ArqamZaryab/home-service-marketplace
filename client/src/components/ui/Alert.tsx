import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

const ALERT_STYLES: Record<
  AlertVariant,
  { container: string; icon: typeof Info; iconLabel: string }
> = {
  info: {
    container: 'border-emerald-200 bg-[#D1FAE5]/45 text-[#064E3B]',
    icon: Info,
    iconLabel: 'Information',
  },
  success: {
    container: 'border-emerald-300 bg-[#D1FAE5]/75 text-[#064E3B]',
    icon: CheckCircle2,
    iconLabel: 'Success',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: AlertCircle,
    iconLabel: 'Warning',
  },
  error: {
    container: 'border-red-200 bg-red-50 text-red-900',
    icon: XCircle,
    iconLabel: 'Error',
  },
};

export function Alert({ variant = 'info', title, children, className = '' }: AlertProps) {
  const { container, icon: Icon, iconLabel } = ALERT_STYLES[variant];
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
