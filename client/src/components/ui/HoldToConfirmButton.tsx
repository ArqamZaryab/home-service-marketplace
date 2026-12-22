import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from 'framer-motion';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { TRIONN_FAST_TRANSITION } from '../../lib/motion';

export type HoldToConfirmVariant = 'volt' | 'monochrome' | 'danger';

export interface HoldToConfirmButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'onClick' | 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd' | 'children'
  > {
  /** Idle label displayed inside the button in Martian Mono uppercase. */
  label: string;
  /** Label shown once the hold completes or while the action is in flight. */
  completedLabel?: string;
  /** Accessible button name (defaults to `label`). */
  ariaLabel?: string;
  /** Duration in milliseconds required to complete a pointer hold (default: 900ms). */
  holdDurationMs?: number;
  /** Locks repeat activations and displays the completed/loading state. */
  isLoading?: boolean;
  /** Visual accent style: 'volt' (#E8EE26 sweep), 'monochrome' (#FFFFFF), or 'danger' (#EF4444 border). */
  confirmVariant?: HoldToConfirmVariant;
  /** Optional pre-flight check (e.g., form validation). Return false to abort filling. */
  onBeforeHold?: () => boolean;
  /** Triggered on completed 900ms pointer hold, keyboard Enter/Space, or programmatic click. */
  onConfirm: () => void | Promise<void>;
}

const DEFAULT_HOLD_DURATION_MS = 900;

/**
 * Tactile hold-to-confirm button styled for our Obsidian (#121413) & Signal Volt (#E8EE26)
 * design system, with crisp left-to-right progress sweep, spring snap-back on early release,
 * and full keyboard / programmatic click accessibility.
 */
export function HoldToConfirmButton({
  label,
  completedLabel = 'Confirmed',
  ariaLabel,
  holdDurationMs = DEFAULT_HOLD_DURATION_MS,
  isLoading = false,
  confirmVariant = 'volt',
  disabled = false,
  type = 'button',
  className = '',
  onBeforeHold,
  onConfirm,
  ...restProps
}: HoldToConfirmButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const fillProgress = useMotionValue(0);
  const clipRight = useTransform(fillProgress, (value) => {
    const clamped = Math.max(0, Math.min(1, value));
    return `inset(0 ${(1 - clamped) * 100}% 0 0)`;
  });

  const [isHolding, setIsHolding] = useState(false);
  const [hasCompletedHold, setHasCompletedHold] = useState(false);

  const holdTimerRef = useRef<number | null>(null);
  const resetCompletedTimerRef = useRef<number | null>(null);
  const releaseFlagTimerRef = useRef<number | null>(null);
  const fillAnimationRef = useRef<AnimationPlaybackControls | null>(null);
  const isHoldingRef = useRef(false);
  const holdCompletedRef = useRef(false);
  const trustedIncompleteReleaseRef = useRef(false);
  const validationRejectedPointerRef = useRef(false);
  const prevLoadingRef = useRef(isLoading);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const clearReleaseFlagTimer = useCallback(() => {
    if (releaseFlagTimerRef.current !== null) {
      window.clearTimeout(releaseFlagTimerRef.current);
      releaseFlagTimerRef.current = null;
    }
  }, []);

  const clearResetCompletedTimer = useCallback(() => {
    if (resetCompletedTimerRef.current !== null) {
      window.clearTimeout(resetCompletedTimerRef.current);
      resetCompletedTimerRef.current = null;
    }
  }, []);

  const stopFillAnimation = useCallback(() => {
    fillAnimationRef.current?.stop();
    fillAnimationRef.current = null;
  }, []);

  const springResetFill = useCallback(() => {
    stopFillAnimation();
    if (prefersReducedMotion) {
      fillProgress.set(0);
      return;
    }
    fillAnimationRef.current = animate(fillProgress, 0, {
      type: 'spring',
      duration: 0.25,
      bounce: 0.08,
    });
  }, [fillProgress, prefersReducedMotion, stopFillAnimation]);

  // Reset completion visual state smoothly when an async submission finishes or retries.
  useEffect(() => {
    if (prevLoadingRef.current && !isLoading) {
      setHasCompletedHold(false);
      holdCompletedRef.current = false;
      springResetFill();
    }
    prevLoadingRef.current = isLoading;
  }, [isLoading, springResetFill]);

  // Cleanup active timers and animations on unmount.
  useEffect(() => {
    return () => {
      clearHoldTimer();
      clearReleaseFlagTimer();
      clearResetCompletedTimer();
      stopFillAnimation();
    };
  }, [clearHoldTimer, clearReleaseFlagTimer, clearResetCompletedTimer, stopFillAnimation]);

  const triggerConfirmedAction = useCallback(() => {
    setIsHolding(false);
    isHoldingRef.current = false;
    setHasCompletedHold(true);

    stopFillAnimation();
    if (prefersReducedMotion) {
      fillProgress.set(1);
    } else {
      fillAnimationRef.current = animate(fillProgress, 1, TRIONN_FAST_TRANSITION);
    }

    clearResetCompletedTimer();
    void onConfirm();

    // If parent executes synchronously without toggling `isLoading`, reset cleanly after morph.
    resetCompletedTimerRef.current = window.setTimeout(() => {
      if (!prevLoadingRef.current) {
        setHasCompletedHold(false);
        holdCompletedRef.current = false;
        springResetFill();
      }
    }, 1500);
  }, [
    clearResetCompletedTimer,
    fillProgress,
    onConfirm,
    prefersReducedMotion,
    springResetFill,
    stopFillAnimation,
  ]);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (disabled || isLoading || hasCompletedHold) {
      return;
    }
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    clearReleaseFlagTimer();
    trustedIncompleteReleaseRef.current = false;
    holdCompletedRef.current = false;
    validationRejectedPointerRef.current = false;

    if (onBeforeHold && !onBeforeHold()) {
      validationRejectedPointerRef.current = true;
      return;
    }

    clearHoldTimer();
    clearResetCompletedTimer();
    stopFillAnimation();

    isHoldingRef.current = true;
    setIsHolding(true);

    if (prefersReducedMotion) {
      fillProgress.set(1);
    } else {
      fillProgress.set(0);
      fillAnimationRef.current = animate(fillProgress, 1, {
        duration: holdDurationMs / 1000,
        ease: 'linear',
      });
    }

    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      if (!isHoldingRef.current) {
        return;
      }
      holdCompletedRef.current = true;
      trustedIncompleteReleaseRef.current = false;
      triggerConfirmedAction();
    }, holdDurationMs);
  };

  const cancelIncompleteHold = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isHoldingRef.current) {
      return;
    }

    clearHoldTimer();
    isHoldingRef.current = false;
    setIsHolding(false);

    if (!holdCompletedRef.current) {
      if (event.nativeEvent.isTrusted) {
        trustedIncompleteReleaseRef.current = true;
        clearReleaseFlagTimer();
        releaseFlagTimerRef.current = window.setTimeout(() => {
          trustedIncompleteReleaseRef.current = false;
        }, 120);
      }
      springResetFill();
    }
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (type === 'submit') {
      event.preventDefault();
    }

    if (disabled || isLoading || hasCompletedHold) {
      return;
    }

    // Consume trailing browser click after a completed 900ms hold.
    if (holdCompletedRef.current) {
      holdCompletedRef.current = false;
      return;
    }

    // Abort click if pointerDown already caught validation errors.
    if (validationRejectedPointerRef.current) {
      validationRejectedPointerRef.current = false;
      return;
    }

    // Reject quick mouse/touch clicks (< 900ms) in real browsers so hold-to-confirm stays intentional.
    if (trustedIncompleteReleaseRef.current && event.nativeEvent.isTrusted) {
      trustedIncompleteReleaseRef.current = false;
      return;
    }

    // Keyboard activation (Enter/Space) or programmatic click runs validation first if provided.
    if (onBeforeHold && !onBeforeHold()) {
      return;
    }

    triggerConfirmedAction();
  };

  const showCompleted = isLoading || hasCompletedHold;

  const isVolt = confirmVariant === 'volt';
  const isDanger = confirmVariant === 'danger';

  const borderClass = isDanger
    ? 'border-[#EF4444]/60 hover:border-[#EF4444]'
    : isVolt
      ? 'border-[#E8EE26]/55 hover:border-[#E8EE26]'
      : 'border-[#434343] hover:border-white/60';

  const fillBgClass = isDanger
    ? 'bg-[#EF4444]'
    : isVolt
      ? 'bg-[#E8EE26]'
      : 'bg-[#FFFFFF]';

  const idleTextClass = isDanger
    ? 'text-[#FCA5A5]'
    : isVolt
      ? 'text-[#E8EE26]'
      : 'text-[#F4EFE6]';

  const filledTextClass = isDanger ? 'text-[#FFFFFF]' : 'text-[#121413]';

  const renderLabelContent = (forOverlay: boolean) => (
    <>
      {showCompleted ? (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="h-3.5 w-3.5 shrink-0"
          >
            <motion.path
              d="M3.2 8.4L6.4 11.6L12.8 4.4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={prefersReducedMotion || forOverlay ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.26, ease: [0.19, 1, 0.22, 1] }}
            />
          </svg>
          <span>{completedLabel}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </>
  );

  return (
    <motion.button
      type={type}
      disabled={disabled || isLoading}
      aria-label={ariaLabel ?? label}
      aria-busy={isLoading}
      onPointerDown={handlePointerDown}
      onPointerUp={cancelIncompleteHold}
      onPointerLeave={cancelIncompleteHold}
      onPointerCancel={cancelIncompleteHold}
      onClick={handleClick}
      animate={prefersReducedMotion ? undefined : { scale: isHolding ? 0.97 : 1 }}
      transition={{ duration: 0.16, ease: [0.19, 1, 0.22, 1] }}
      className={`relative isolate inline-flex min-h-[44px] min-w-[200px] select-none touch-none items-center justify-center overflow-hidden rounded-full border bg-[#121413] px-5 py-2.5 transition-colors duration-200 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8EE26] disabled:cursor-not-allowed disabled:border-[#434343]/40 disabled:opacity-60 ${borderClass} ${className}`.trim()}
      {...restProps}
    >
      {/* Progress fill swept smoothly from left to right */}
      <motion.span
        aria-hidden="true"
        data-testid="hold-progress-fill"
        style={{ scaleX: fillProgress, transformOrigin: 'left center' }}
        className={`pointer-events-none absolute inset-0 ${fillBgClass}`}
      />

      {/* Base accessible label */}
      <span
        className={`relative z-10 inline-flex items-center justify-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] ${
          showCompleted ? filledTextClass : idleTextClass
        }`}
      >
        {renderLabelContent(false)}
      </span>

      {/* Clipped high-contrast label sweeping cleanly in lockstep with the progress fill */}
      {!showCompleted && (
        <motion.span
          aria-hidden="true"
          style={{ clipPath: clipRight }}
          className={`pointer-events-none absolute inset-0 z-20 inline-flex items-center justify-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] ${filledTextClass}`}
        >
          {renderLabelContent(true)}
        </motion.span>
      )}
    </motion.button>
  );
}
