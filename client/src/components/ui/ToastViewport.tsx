import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

export interface ToastViewportProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const TOAST_META: Record<
  ToastType,
  { borderClass: string; dotClass: string; iconClass: string; icon: typeof Info }
> = {
  success: {
    borderClass: 'border-[#434343]',
    dotClass: 'bg-[#22C55E]',
    iconClass: 'text-[#22C55E]',
    icon: CheckCircle2,
  },
  error: {
    borderClass: 'border-[#EF4444]/50',
    dotClass: 'bg-[#EF4444]',
    iconClass: 'text-[#EF4444]',
    icon: AlertCircle,
  },
  info: {
    borderClass: 'border-white/20',
    dotClass: 'bg-[#FFFFFF]',
    iconClass: 'text-[#FFFFFF]',
    icon: Info,
  },
};

/**
 * Accessible dark monochrome toast stack positioned top-center on mobile and bottom-right on desktop.
 */
export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-label="Notifications"
      className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col gap-2.5 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:top-auto sm:w-full sm:max-w-sm"
    >
      {toasts.map((toast) => {
        const { borderClass, iconClass, icon: Icon } = TOAST_META[toast.type];
        return (
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className={`animate-toast-in pointer-events-auto flex items-center gap-3 rounded-[7px] border bg-[#141414] px-3.5 py-2.5 text-[#D8D8D8] ${borderClass}`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${iconClass}`} aria-hidden="true" />
            <p className="flex-1 text-sm font-medium leading-snug text-[#FFFFFF]">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-[#9A9A9A] transition-colors hover:bg-white/10 hover:text-[#FFFFFF] sm:min-h-[36px] sm:min-w-[36px]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
