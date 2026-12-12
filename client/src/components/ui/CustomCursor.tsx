import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { TRIONN_EASE } from '../../lib/motion';

const CURSOR_SPRING = {
  stiffness: 500,
  damping: 35,
  mass: 0.5,
} as const;

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [data-cursor="interactive"]';

function canUseFinePointerCursor(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return hasFinePointer && !prefersReducedMotion;
}

/**
 * Desktop-only TRIONN magnetic reticle cursor running on Framer Motion MotionValues + Springs
 * outside React's render cycle for 60fps pointer tracking.
 */
export function CustomCursor() {
  const [isEnabled, setIsEnabled] = useState<boolean>(() => canUseFinePointerCursor());
  const [isVisible, setIsVisible] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const visibleRef = useRef(false);
  const interactiveRef = useRef(false);
  const pressedRef = useRef(false);

  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);
  const targetRingX = useMotionValue(-100);
  const targetRingY = useMotionValue(-100);

  const ringX = useSpring(targetRingX, CURSOR_SPRING);
  const ringY = useSpring(targetRingY, CURSOR_SPRING);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const finePointerMedia = window.matchMedia('(pointer: fine)');
    const reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncCapabilities = () => {
      const enabled = finePointerMedia.matches && !reducedMotionMedia.matches;
      setIsEnabled(enabled);
      if (!enabled) {
        visibleRef.current = false;
        interactiveRef.current = false;
        pressedRef.current = false;
        setIsVisible(false);
        setIsInteractive(false);
        setIsPressed(false);
      }
    };

    syncCapabilities();

    finePointerMedia.addEventListener?.('change', syncCapabilities);
    reducedMotionMedia.addEventListener?.('change', syncCapabilities);

    return () => {
      finePointerMedia.removeEventListener?.('change', syncCapabilities);
      reducedMotionMedia.removeEventListener?.('change', syncCapabilities);
    };
  }, []);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const updateVisible = (next: boolean) => {
      if (visibleRef.current !== next) {
        visibleRef.current = next;
        setIsVisible(next);
      }
    };

    const updateInteractive = (next: boolean) => {
      if (interactiveRef.current !== next) {
        interactiveRef.current = next;
        setIsInteractive(next);
      }
    };

    const updatePressed = (next: boolean) => {
      if (pressedRef.current !== next) {
        pressedRef.current = next;
        setIsPressed(next);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        updateVisible(false);
        return;
      }

      dotX.set(event.clientX);
      dotY.set(event.clientY);

      const candidate =
        event.target instanceof Element ? event.target.closest(INTERACTIVE_SELECTOR) : null;
      const isActiveTarget = Boolean(
        candidate &&
          !candidate.matches(':disabled') &&
          candidate.getAttribute('aria-disabled') !== 'true'
      );

      updateInteractive(isActiveTarget);

      if (isActiveTarget && candidate) {
        const rect = candidate.getBoundingClientRect();
        // Apply gentle magnetic pull only to compact interactive controls so large rows stay pixel-true.
        if (rect.width > 0 && rect.width <= 260 && rect.height <= 90) {
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          const pullX = Math.max(-10, Math.min(10, (centerX - event.clientX) * 0.22));
          const pullY = Math.max(-8, Math.min(8, (centerY - event.clientY) * 0.22));
          targetRingX.set(event.clientX + pullX);
          targetRingY.set(event.clientY + pullY);
        } else {
          targetRingX.set(event.clientX);
          targetRingY.set(event.clientY);
        }
      } else {
        targetRingX.set(event.clientX);
        targetRingY.set(event.clientY);
      }

      updateVisible(true);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        return;
      }
      updatePressed(true);
    };

    const handlePointerUp = () => {
      updatePressed(false);
    };

    const handlePointerLeaveWindow = () => {
      updateVisible(false);
      updateInteractive(false);
      updatePressed(false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });
    window.addEventListener('blur', handlePointerLeaveWindow);
    document.documentElement.addEventListener('mouseleave', handlePointerLeaveWindow);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('blur', handlePointerLeaveWindow);
      document.documentElement.removeEventListener('mouseleave', handlePointerLeaveWindow);
    };
  }, [dotX, dotY, isEnabled, targetRingX, targetRingY]);

  if (!isEnabled) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-testid="custom-cursor"
      className="pointer-events-none fixed inset-0 z-[9999]"
    >
      {/* 28px -> 48px spring reticle ring */}
      <motion.div
        style={{ x: ringX, y: ringY, left: -24, top: -24 }}
        animate={{ opacity: isVisible ? 1 : 0 }}
        transition={{ duration: 0.16, ease: TRIONN_EASE }}
        className="pointer-events-none fixed flex h-12 w-12 items-center justify-center mix-blend-difference"
      >
        <motion.span
          data-testid="custom-cursor-ring"
          data-interactive={isInteractive ? 'true' : 'false'}
          animate={{
            width: isInteractive ? 48 : 28,
            height: isInteractive ? 48 : 28,
            scale: isPressed ? 0.84 : 1,
            backgroundColor: isInteractive
              ? 'rgba(255, 255, 255, 0.16)'
              : 'rgba(255, 255, 255, 0)',
            borderColor: isInteractive
              ? 'rgba(255, 255, 255, 0.72)'
              : 'rgba(255, 255, 255, 0.3)',
          }}
          transition={{ duration: 0.22, ease: TRIONN_EASE }}
          className="block rounded-full border"
        />
      </motion.div>

      {/* Crisp 6px center dot */}
      <motion.div
        style={{ x: dotX, y: dotY, left: -3, top: -3 }}
        animate={{
          opacity: isVisible ? 1 : 0,
          scale: isPressed ? 0.75 : isInteractive ? 0.65 : 1,
        }}
        transition={{ duration: 0.14, ease: TRIONN_EASE }}
        className="pointer-events-none fixed h-1.5 w-1.5 rounded-full bg-[#FFFFFF] mix-blend-difference"
      />
    </div>
  );
}
