import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { TRIONN_EASE } from '../../lib/motion';

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [data-cursor="interactive"]';
const TEXT_INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

const ORB_SPRING = {
  stiffness: 620,
  damping: 32,
  mass: 0.28,
} as const;

const GLOW_SPRING = {
  stiffness: 180,
  damping: 26,
  mass: 0.6,
} as const;

const TRAIL_NODE_COUNT = 16;

type CursorMode = 'default' | 'interactive' | 'text';

interface TrailNode {
  x: number;
  y: number;
}

function canUseFinePointerCursor(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return hasFinePointer && !prefersReducedMotion;
}

function unwrapAngleDeg(previousAngle: number, nextAngle: number): number {
  const delta = ((((nextAngle - previousAngle) % 360) + 540) % 360) - 180;
  return previousAngle + delta;
}

/**
 * Desktop-only TRIONN fluid monochrome cursor:
 * - Single velocity-squashing liquid orb (zero outer concentric rings)
 * - 60fps auto-sleeping Canvas 2D tapered fluid ribbon wake
 * - Soft ambient surface spotlight & context-aware hover/input morphing
 */
export function CustomCursor() {
  const [isEnabled, setIsEnabled] = useState<boolean>(() => canUseFinePointerCursor());
  const [isVisible, setIsVisible] = useState(false);
  const [cursorMode, setCursorMode] = useState<CursorMode>('default');
  const [isPressed, setIsPressed] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef(false);
  const modeRef = useRef<CursorMode>('default');
  const pressedRef = useRef(false);

  const pointerPosRef = useRef<{ x: number; y: number }>({ x: -120, y: -120 });
  const prevPointerRef = useRef<{ x: number; y: number }>({ x: -120, y: -120 });
  const velocityRef = useRef<{ vx: number; vy: number; angle: number; stretch: number }>({
    vx: 0,
    vy: 0,
    angle: 0,
    stretch: 1,
  });
  const trailNodesRef = useRef<TrailNode[]>([]);
  const trailEnergyRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const idleFramesRef = useRef<number>(0);

  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);

  const orbX = useSpring(rawX, ORB_SPRING);
  const orbY = useSpring(rawY, ORB_SPRING);
  const glowX = useSpring(rawX, GLOW_SPRING);
  const glowY = useSpring(rawY, GLOW_SPRING);

  const orbScaleX = useMotionValue(1);
  const orbScaleY = useMotionValue(1);
  const orbRotate = useMotionValue(0);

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
        modeRef.current = 'default';
        pressedRef.current = false;
        setIsVisible(false);
        setCursorMode('default');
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

    const syncCanvasSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    syncCanvasSize();

    const clearCanvas = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.clearRect(0, 0, window.innerWidth + 2, window.innerHeight + 2);
      }
    };

    const tickFluidFrame = (now: number) => {
      const dtMs = lastFrameTimeRef.current > 0 ? now - lastFrameTimeRef.current : 16.6667;
      lastFrameTimeRef.current = now;
      const dtRatio = Math.min(2.5, Math.max(0.25, dtMs / 16.6667));

      const targetX = pointerPosRef.current.x;
      const targetY = pointerPosRef.current.y;

      if (trailNodesRef.current.length === 0) {
        trailNodesRef.current = Array.from({ length: TRAIL_NODE_COUNT }, () => ({
          x: targetX,
          y: targetY,
        }));
        prevPointerRef.current = { x: targetX, y: targetY };
      }

      // Frame-rate-independent velocity smoothing for liquid orb squash & stretch
      const rawDx = targetX - prevPointerRef.current.x;
      const rawDy = targetY - prevPointerRef.current.y;
      prevPointerRef.current = { x: targetX, y: targetY };

      const vel = velocityRef.current;
      const velBlend = 1 - Math.pow(1 - 0.35, dtRatio);
      const velocityDecay = Math.pow(0.76, dtRatio);

      vel.vx = vel.vx * velocityDecay + rawDx * velBlend;
      vel.vy = vel.vy * velocityDecay + rawDy * velBlend;

      const speed = Math.hypot(vel.vx, vel.vy);
      const targetStretch =
        modeRef.current === 'text' ? 1 : 1 + Math.min(0.6, speed * 0.022);
      const stretchBlend = 1 - Math.pow(1 - 0.28, dtRatio);
      vel.stretch += (targetStretch - vel.stretch) * stretchBlend;

      if (speed > 0.35) {
        const rawAngleDeg = (Math.atan2(vel.vy, vel.vx) * 180) / Math.PI;
        vel.angle = unwrapAngleDeg(vel.angle, rawAngleDeg);
        trailEnergyRef.current = Math.min(1, trailEnergyRef.current + Math.min(0.45, speed * 0.03));
      } else {
        trailEnergyRef.current *= Math.pow(0.86, dtRatio);
      }

      const squeeze = 1 / Math.sqrt(Math.max(1, vel.stretch));
      orbScaleX.set(vel.stretch);
      orbScaleY.set(squeeze);
      orbRotate.set(vel.angle);

      // Update tapered Verlet ribbon nodes
      const nodes = trailNodesRef.current;
      nodes[0].x = targetX;
      nodes[0].y = targetY;

      const nodeFollow = 1 - Math.pow(1 - 0.44, dtRatio);
      let maxSpread = 0;
      for (let i = 1; i < nodes.length; i += 1) {
        const prev = nodes[i - 1];
        const curr = nodes[i];
        curr.x += (prev.x - curr.x) * nodeFollow;
        curr.y += (prev.y - curr.y) * nodeFollow;
        maxSpread = Math.max(maxSpread, Math.hypot(prev.x - curr.x, prev.y - curr.y));
      }

      // Draw monochrome liquid ink wake
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, window.innerWidth + 2, window.innerHeight + 2);

        const energy = trailEnergyRef.current;
        if (visibleRef.current && energy > 0.02 && maxSpread > 0.15) {
          const baseWidth = modeRef.current === 'interactive' ? 11 : modeRef.current === 'text' ? 3 : 6.5;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          for (let i = 0; i < nodes.length - 1; i += 1) {
            const p0 = nodes[i];
            const p1 = nodes[i + 1];
            const next = nodes[Math.min(i + 2, nodes.length - 1)];
            const midX = (p1.x + next.x) * 0.5;
            const midY = (p1.y + next.y) * 0.5;

            const progress = 1 - i / (nodes.length - 1);
            const alpha = progress * progress * 0.28 * energy;
            const strokeWidth = Math.max(0.5, baseWidth * progress);

            if (alpha <= 0.004) {
              continue;
            }

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.quadraticCurveTo(p1.x, p1.y, midX, midY);
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(4)})`;
            ctx.lineWidth = strokeWidth;
            ctx.stroke();
          }
        }
      }

      const isSettled =
        !visibleRef.current ||
        (speed < 0.04 &&
          maxSpread < 0.12 &&
          Math.abs(vel.stretch - 1) < 0.004 &&
          trailEnergyRef.current < 0.015);

      if (isSettled) {
        idleFramesRef.current += 1;
      } else {
        idleFramesRef.current = 0;
      }

      if (idleFramesRef.current >= 6) {
        vel.vx = 0;
        vel.vy = 0;
        vel.stretch = 1;
        orbScaleX.set(1);
        orbScaleY.set(1);
        clearCanvas();
        rafIdRef.current = null;
        lastFrameTimeRef.current = 0;
        return;
      }

      rafIdRef.current = window.requestAnimationFrame(tickFluidFrame);
    };

    const ensureLoopRunning = () => {
      idleFramesRef.current = 0;
      if (rafIdRef.current === null) {
        lastFrameTimeRef.current = 0;
        rafIdRef.current = window.requestAnimationFrame(tickFluidFrame);
      }
    };

    const updateVisible = (next: boolean) => {
      if (visibleRef.current !== next) {
        visibleRef.current = next;
        setIsVisible(next);
      }
    };

    const updateMode = (next: CursorMode) => {
      if (modeRef.current !== next) {
        modeRef.current = next;
        setCursorMode(next);
      }
    };

    const updatePressed = (next: boolean) => {
      if (pressedRef.current !== next) {
        pressedRef.current = next;
        setIsPressed(next);
      }
    };

    const resolveCursorMode = (target: EventTarget | null): CursorMode => {
      if (!(target instanceof Element)) {
        return 'default';
      }

      const interactiveEl = target.closest(INTERACTIVE_SELECTOR);
      if (
        interactiveEl &&
        !interactiveEl.matches(':disabled') &&
        interactiveEl.getAttribute('aria-disabled') !== 'true'
      ) {
        return 'interactive';
      }

      const textEl = target.closest(TEXT_INPUT_SELECTOR);
      if (textEl) {
        return 'text';
      }

      return 'default';
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        updateVisible(false);
        return;
      }

      if (
        event.target instanceof Element &&
        event.target.closest('[data-cursor-suppress="true"]')
      ) {
        updateVisible(false);
        trailEnergyRef.current = 0;
        clearCanvas();
        return;
      }

      const wasHidden = !visibleRef.current;
      pointerPosRef.current = { x: event.clientX, y: event.clientY };

      if (wasHidden) {
        prevPointerRef.current = { x: event.clientX, y: event.clientY };
        trailNodesRef.current = Array.from({ length: TRAIL_NODE_COUNT }, () => ({
          x: event.clientX,
          y: event.clientY,
        }));
      }

      rawX.set(event.clientX);
      rawY.set(event.clientY);

      updateMode(resolveCursorMode(event.target));
      updateVisible(true);
      ensureLoopRunning();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        return;
      }
      updatePressed(true);
      trailEnergyRef.current = Math.min(1, trailEnergyRef.current + 0.35);
      ensureLoopRunning();
    };

    const handlePointerUp = () => {
      updatePressed(false);
    };

    const handlePointerLeaveWindow = () => {
      updateVisible(false);
      updateMode('default');
      updatePressed(false);
      trailEnergyRef.current = 0;
      clearCanvas();
    };

    window.addEventListener('resize', syncCanvasSize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });
    window.addEventListener('blur', handlePointerLeaveWindow);
    document.documentElement.addEventListener('mouseleave', handlePointerLeaveWindow);

    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      window.removeEventListener('resize', syncCanvasSize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('blur', handlePointerLeaveWindow);
      document.documentElement.removeEventListener('mouseleave', handlePointerLeaveWindow);
    };
  }, [isEnabled, orbRotate, orbScaleX, orbScaleY, rawX, rawY]);

  if (!isEnabled) {
    return null;
  }

  const isInteractive = cursorMode === 'interactive';
  const isText = cursorMode === 'text';
  const targetSize = isInteractive ? 34 : isText ? 6 : 10;

  return (
    <div
      aria-hidden="true"
      data-testid="custom-cursor"
      className="pointer-events-none fixed inset-0 z-[9999]"
    >
      {/* Subtle monochrome ambient spotlight behind dark editorial cards */}
      <motion.div
        style={{
          x: glowX,
          y: glowY,
          left: -120,
          top: -120,
          background:
            'radial-gradient(circle, rgba(255, 255, 255, 0.065) 0%, rgba(255, 255, 255, 0.02) 42%, rgba(255, 255, 255, 0) 72%)',
        }}
        animate={{
          opacity: isVisible ? (isInteractive ? 1 : isText ? 0.35 : 0.75) : 0,
          scale: isPressed ? 0.9 : isInteractive ? 1.12 : 1,
        }}
        transition={{ duration: 0.25, ease: TRIONN_EASE }}
        className="pointer-events-none fixed h-60 w-60 rounded-full"
      />

      {/* 60fps Canvas 2D tapered liquid ribbon trail */}
      <canvas
        ref={canvasRef}
        data-testid="custom-cursor-trail"
        className="pointer-events-none fixed inset-0 h-full w-full"
      />

      {/* Single adaptive liquid mercury orb with velocity squash-and-stretch */}
      <motion.div
        style={{ x: orbX, y: orbY, left: -24, top: -24 }}
        animate={{
          opacity: isVisible ? (isText ? 0.42 : 1) : 0,
        }}
        transition={{ duration: 0.16, ease: TRIONN_EASE }}
        className="pointer-events-none fixed flex h-12 w-12 items-center justify-center mix-blend-difference"
      >
        <motion.div
          style={{
            rotate: orbRotate,
            scaleX: orbScaleX,
            scaleY: orbScaleY,
          }}
          className="flex items-center justify-center"
        >
          <motion.span
            data-testid="custom-cursor-dot"
            data-interactive={isInteractive ? 'true' : 'false'}
            data-cursor-mode={cursorMode}
            animate={{
              width: targetSize,
              height: targetSize,
              scale: isPressed ? 0.76 : 1,
            }}
            transition={{ duration: 0.22, ease: TRIONN_EASE }}
            className="block rounded-full bg-[#FFFFFF]"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
