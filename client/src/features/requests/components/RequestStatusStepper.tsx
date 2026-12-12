import { motion, useReducedMotion } from 'framer-motion';
import { Ban, Check, X } from 'lucide-react';
import type { RequestStatus } from '../../../components/ui';
import { TRIONN_EASE } from '../../../lib/motion';

export interface RequestStatusStepperProps {
  status: RequestStatus;
}

const MAIN_STEPS = [
  { key: 'REQUESTED', label: '1. Requested' },
  { key: 'ACCEPTED', label: '2. Accepted' },
  { key: 'COMPLETED', label: '3. Completed' },
] as const;

/**
 * Monochrome animated 3-step visual progress tracker for service request lifecycle states.
 */
export function RequestStatusStepper({ status }: RequestStatusStepperProps) {
  const prefersReducedMotion = useReducedMotion();
  const isTerminalCancelledOrDeclined = status === 'DECLINED' || status === 'CANCELLED';
  const completedIndex =
    status === 'COMPLETED' ? 2 : status === 'ACCEPTED' ? 1 : 0;

  return (
    <div
      aria-label="Request workflow progress"
      className="rounded-[7px] border border-[#434343]/60 bg-[#0C0C0C] px-3.5 py-3.5"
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
            <li key={step.key} className="flex min-w-0 items-center gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold transition-colors duration-300 ${
                    isCompleted || isStep1DoneBeforeTerminate
                      ? 'bg-[#FFFFFF] text-[#000000]'
                      : 'border border-[#434343] bg-[#141414] text-[#9A9A9A]'
                  } ${
                    isActiveStep ? 'ring-4 ring-white/15' : ''
                  }`.trim()}
                >
                  {isCompleted || isStep1DoneBeforeTerminate ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    index + 1
                  )}
                </span>

                <span
                  className={`truncate font-mono text-[11px] uppercase tracking-[-0.04em] ${
                    isCompleted || isStep1DoneBeforeTerminate
                      ? 'text-[#FFFFFF]'
                      : 'text-[#9A9A9A]'
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {index < MAIN_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="relative hidden h-[1px] flex-1 overflow-hidden bg-[#434343]/60 sm:block"
                >
                  <motion.span
                    className="absolute inset-0 origin-left bg-[#FFFFFF]"
                    initial={false}
                    animate={{ scaleX: connectorFilled ? 1 : 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.42,
                      ease: TRIONN_EASE,
                    }}
                  />
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {isTerminalCancelledOrDeclined && (
        <div
          className={`mt-3 flex items-center gap-2 rounded-[7px] border px-3 py-2 font-mono text-[11px] uppercase tracking-[-0.04em] ${
            status === 'DECLINED'
              ? 'border-[#EF4444]/40 bg-[#1D1011] text-[#FEE2E2]'
              : 'border-[#434343]/70 bg-[#141414] text-[#D8D8D8]'
          }`}
        >
          {status === 'DECLINED' ? (
            <X className="h-3.5 w-3.5 shrink-0 text-[#EF4444]" aria-hidden="true" />
          ) : (
            <Ban className="h-3.5 w-3.5 shrink-0 text-[#EF4444]" aria-hidden="true" />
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
