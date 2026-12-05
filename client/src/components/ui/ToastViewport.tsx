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

const TOAST_META: Record<ToastType, { container: string; icon: typeof Info }> = {
  success: {
    container: 'border-[#C6DFD1] bg-[#EAF3EE] text-[#1B4D36]',
    icon: CheckCircle2,
  },
  error: {
    container: 'border-[#FECACA] bg-[#FEE2E2] text-[#991B1B]',
    icon: AlertCircle,
  },
  info: {
    container: 'border-[#D5DFEC] bg-white text-[#0F172A]',
    icon: Info,
  },
};

/**
 * Accessible slide-in toast stack positioned top-center on mobile and bottom-right on desktop.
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
        const { container, icon: Icon } = TOAST_META[toast.type];
        return (
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className={`animate-toast-in pointer-events-auto flex items-center gap-3 rounded-xl border px-3.5 py-2.5 shadow-[0_10px_25px_rgba(15,30,51,0.12)] ${container}`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-current/75 transition-colors hover:bg-black/5 hover:text-current sm:min-h-[36px] sm:min-w-[36px]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
