import { Ban, Check, X } from 'lucide-react';
import type { RequestStatus } from '../../../components/ui';

export interface RequestStatusStepperProps {
  status: RequestStatus;
}

const MAIN_STEPS = [
  { key: 'REQUESTED', label: '1. Requested' },
  { key: 'ACCEPTED', label: '2. Accepted' },
  { key: 'COMPLETED', label: '3. Completed' },
] as const;

/**
 * Compact 3-step visual progress tracker for service request lifecycle states.
 */
export function RequestStatusStepper({ status }: RequestStatusStepperProps) {
  const isTerminalCancelledOrDeclined = status === 'DECLINED' || status === 'CANCELLED';
  const completedIndex =
    status === 'COMPLETED' ? 2 : status === 'ACCEPTED' ? 1 : 0;

  return (
    <div
      aria-label="Request workflow progress"
      className="rounded-xl border border-[#E5E3DC] bg-[#FAF9F6] px-3.5 py-3"
    >
      <ol className="grid grid-cols-3 items-center gap-2">
        {MAIN_STEPS.map((step, index) => {
          const isCompleted =
            !isTerminalCancelledOrDeclined && index <= completedIndex;
          const isStep1DoneBeforeTerminate =
            isTerminalCancelledOrDeclined && index === 0;
          const isActiveStep =
            (status === 'PENDING' && index === 0) ||
            (status === 'ACCEPTED' && index === 1) ||
            (status === 'COMPLETED' && index === 2);
          const connectorFilled =
            !isTerminalCancelledOrDeclined && index < completedIndex;

          return (
            <li key={step.key} className="flex min-w-0 items-center gap-1.5">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                    isCompleted || isStep1DoneBeforeTerminate
                      ? 'bg-[#1B365D] text-white'
                      : 'border border-[#CBD5E1] bg-white text-[#475569]'
                  } ${
                    isActiveStep ? 'ring-4 ring-[#1B365D]/20' : ''
                  }`.trim()}
                >
                  {isCompleted || isStep1DoneBeforeTerminate ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    index + 1
                  )}
                </span>

                <span
                  className={`truncate text-xs font-semibold ${
                    isCompleted || isStep1DoneBeforeTerminate
                      ? 'text-[#0F1E33]'
                      : 'text-[#475569]'
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {index < MAIN_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`hidden h-0.5 flex-1 rounded-full sm:block ${
                    connectorFilled ? 'bg-[#1B365D]' : 'bg-[#D5DFEC]'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>

      {isTerminalCancelledOrDeclined && (
        <div
          className={`mt-2.5 flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
            status === 'DECLINED'
              ? 'border-[#FECACA] bg-[#FEE2E2] text-[#991B1B]'
              : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]'
          }`}
        >
          {status === 'DECLINED' ? (
            <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Ban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>
            {status === 'DECLINED'
              ? 'Closed: Provider declined this request'
              : 'Closed: Request cancelled before completion'}
          </span>
        </div>
      )}
    </div>
  );
}
