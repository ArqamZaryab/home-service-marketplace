import { motion, useReducedMotion } from 'framer-motion';
import { Ban, Check, X } from 'lucide-react';
import type { RequestStatus } from '../../components/ui';
import { TRIONN_EASE } from '../../lib/motion';

export interface RequestTimelineProps {
  status: RequestStatus;
}

const TIMELINE_STEPS = [
  { key: 'REQUESTED', code: '01', label: 'REQUESTED' },
  { key: 'ACCEPTED', code: '02', label: 'ACCEPTED' },
  { key: 'COMPLETED', code: '03', label: 'COMPLETED' },
] as const;

/**
 * TRIONN-style animated monochrome progress rail with semantic live pulse rings
 * and inline hairline terminal exception state.
 */
export function RequestTimeline({ status }: RequestTimelineProps) {
  const prefersReducedMotion = useReducedMotion();
  const isTerminal = status === 'DECLINED' || status === 'CANCELLED';

  // Single continuous rail from center of node 0 (16.67%) to center of node 2 (83.33%):
  // 0 -> Pending, 0.5 -> Accepted (middle node), 1 -> Completed (final node).
  const targetFillScaleX =
    status === 'COMPLETED' ? 1 : status === 'ACCEPTED' ? 0.5 : 0;

  return (
    <div
      aria-label="Request workflow progress"
      data-testid="request-timeline"
      data-status={status}
      className="rounded-[7px] border border-[#434343]/60 bg-[#0C0C0C] px-3 py-3.5 sm:px-4"
    >
      <div className="relative">
        {/* Continuous 1px track spanning node 01 center through node 03 center */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-[16.6667%] right-[16.6667%] top-3 h-[1px] overflow-hidden transition-opacity duration-300 ${
            isTerminal ? 'bg-[#434343]/35 opacity-45' : 'bg-[#434343]/70'
          }`}
        >
          <motion.span
            data-testid="timeline-fill-bar"
            className="block h-full w-full origin-left bg-[#FFFFFF]"
            initial={prefersReducedMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: targetFillScaleX }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.45,
              ease: TRIONN_EASE,
            }}
          />
        </div>

        <ol className="relative z-10 grid grid-cols-3 items-start gap-2">
          {TIMELINE_STEPS.map((step, index) => {
            const isCompleted =
              (status === 'ACCEPTED' && index === 0) ||
              status === 'COMPLETED' ||
              (isTerminal && index === 0);
            const isActive =
              (status === 'PENDING' && index === 0) ||
              (status === 'ACCEPTED' && index === 1);
            const isDimmed = isTerminal && index > 0;

            return (
              <li
                key={step.key}
                className={`flex min-w-0 flex-col items-center gap-2 text-center transition-opacity duration-300 ${
                  isDimmed ? 'opacity-35' : 'opacity-100'
                }`}
              >
                <span className="relative flex h-6 w-6 items-center justify-center">
                  {isActive && (
                    <motion.span
                      aria-hidden="true"
                      data-testid={`timeline-pulse-${status.toLowerCase()}`}
                      className={`pointer-events-none absolute -inset-1.5 rounded-full ${
                        status === 'PENDING'
                          ? 'bg-[#F59E0B]/30 ring-1 ring-[#F59E0B]/65'
                          : 'bg-[#22C55E]/30 ring-1 ring-[#22C55E]/65'
                      }`}
                      animate={
                        prefersReducedMotion
                          ? { scale: 1, opacity: 0.7 }
                          : { scale: [1, 1.42, 1], opacity: [0.8, 0.2, 0.8] }
                      }
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
                      }
                    />
                  )}

                  <span
                    aria-hidden="true"
                    className={`relative z-10 inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10px] font-semibold transition-colors duration-300 ${
                      isCompleted || isActive
                        ? 'bg-[#FFFFFF] text-[#000000]'
                        : 'border border-[#434343] bg-[#141414] text-[#9A9A9A]'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    ) : isActive ? (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#000000]" />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#434343]" />
                    )}
                  </span>
                </span>

                <span
                  className={`font-mono text-[10px] uppercase leading-tight tracking-[-0.04em] sm:text-[11px] ${
                    isCompleted || isActive ? 'text-[#FFFFFF]' : 'text-[#9A9A9A]'
                  }`}
                >
                  {`${step.code} ${step.label}`}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {isTerminal && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#434343]/40 pt-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EF4444]/60 bg-[#141414] px-3 py-1 font-mono text-[10px] uppercase tracking-[-0.04em] text-[#FFFFFF]">
            {status === 'DECLINED' ? (
              <X className="h-3 w-3 shrink-0 text-[#EF4444]" aria-hidden="true" />
            ) : (
              <Ban className="h-3 w-3 shrink-0 text-[#EF4444]" aria-hidden="true" />
            )}
            <span>
              {status === 'DECLINED'
                ? 'Closed · Declined by Provider'
                : 'Closed · Request Cancelled'}
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
