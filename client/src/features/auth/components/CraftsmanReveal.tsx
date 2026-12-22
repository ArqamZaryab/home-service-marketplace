import { useEffect, useRef, useState } from 'react';

const LERP_FACTOR = 0.12;
const ACTIVE_RADIUS_PX = 140;

function detectCoarsePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(pointer: coarse)').matches;
}

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface CraftsmanRevealProps {
  className?: string;
}

/**
 * Interactive dual-layer editorial craftsman reveal:
 * - Base layer: classical marble sculpture (/images/craftsman-statue.png)
 * - Reveal layer: pixel-aligned live craftsman (/images/craftsman-real.png)
 * - Desktop: smooth rAF lerp (0.12) updating --rx, --ry, and --rr CSS variables with #E8EE26 viewfinder lens
 * - Touch / coarse pointer: clean STATUE / LIVE Martian Mono toggle pill
 */
export function CraftsmanReveal({ className = '' }: CraftsmanRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lensRef = useRef<HTMLDivElement | null>(null);

  const [isCoarsePointer, setIsCoarsePointer] = useState<boolean>(() => detectCoarsePointer());
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    detectReducedMotion()
  );
  const [touchMode, setTouchMode] = useState<'statue' | 'live'>('statue');

  // Mutable animation state kept outside React renders for 60fps lerp tracking
  const isHoveredRef = useRef(false);
  const targetPosRef = useRef({ x: 0, y: 0 });
  const currentPosRef = useRef({ x: 0, y: 0 });
  const currentRadiusRef = useRef(0);
  const currentOpacityRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const hasPointerEnteredRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncMedia = () => {
      setIsCoarsePointer(coarseQuery.matches);
      setPrefersReducedMotion(motionQuery.matches);
    };

    syncMedia();
    coarseQuery.addEventListener?.('change', syncMedia);
    motionQuery.addEventListener?.('change', syncMedia);

    return () => {
      coarseQuery.removeEventListener?.('change', syncMedia);
      motionQuery.removeEventListener?.('change', syncMedia);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  const applyFrameStyles = (x: number, y: number, radius: number, opacity: number) => {
    const container = containerRef.current;
    if (container) {
      container.style.setProperty('--rx', `${x.toFixed(2)}px`);
      container.style.setProperty('--ry', `${y.toFixed(2)}px`);
      container.style.setProperty('--rr', `${radius.toFixed(2)}px`);
    }

    const lens = lensRef.current;
    if (lens) {
      const scale = radius > 0.1 ? Math.max(0.25, radius / ACTIVE_RADIUS_PX) : 0.25;
      lens.style.opacity = opacity.toFixed(3);
      lens.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
    }
  };

  const startAnimationLoop = () => {
    if (rafIdRef.current !== null) {
      return;
    }

    const tick = () => {
      const targetRadius = isHoveredRef.current ? ACTIVE_RADIUS_PX : 0;
      const targetOpacity = isHoveredRef.current ? 1 : 0;
      const factor = prefersReducedMotion ? 1 : LERP_FACTOR;

      currentPosRef.current.x += (targetPosRef.current.x - currentPosRef.current.x) * factor;
      currentPosRef.current.y += (targetPosRef.current.y - currentPosRef.current.y) * factor;
      currentRadiusRef.current += (targetRadius - currentRadiusRef.current) * factor;
      currentOpacityRef.current += (targetOpacity - currentOpacityRef.current) * factor;

      if (!isHoveredRef.current && currentRadiusRef.current < 0.35) {
        currentRadiusRef.current = 0;
        currentOpacityRef.current = 0;
      }

      applyFrameStyles(
        currentPosRef.current.x,
        currentPosRef.current.y,
        currentRadiusRef.current,
        currentOpacityRef.current
      );

      const posSettled =
        Math.abs(targetPosRef.current.x - currentPosRef.current.x) < 0.25 &&
        Math.abs(targetPosRef.current.y - currentPosRef.current.y) < 0.25;
      const radiusSettled = Math.abs(targetRadius - currentRadiusRef.current) < 0.25;
      const opacitySettled = Math.abs(targetOpacity - currentOpacityRef.current) < 0.01;

      if (!isHoveredRef.current && radiusSettled && opacitySettled) {
        rafIdRef.current = null;
        return;
      }

      if (isHoveredRef.current && posSettled && radiusSettled && opacitySettled) {
        rafIdRef.current = null;
        return;
      }

      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  };

  const handleMouseEnter = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isCoarsePointer) {
      return;
    }
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const rect = container.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    targetPosRef.current = { x, y };
    // Snap initial position on fresh entry so the lens blooms right under the cursor
    if (!hasPointerEnteredRef.current || currentRadiusRef.current <= 0.5) {
      currentPosRef.current = { x, y };
      hasPointerEnteredRef.current = true;
    }

    isHoveredRef.current = true;
    startAnimationLoop();
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isCoarsePointer) {
      return;
    }
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const rect = container.getBoundingClientRect();
    targetPosRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };

    if (!isHoveredRef.current) {
      isHoveredRef.current = true;
    }
    startAnimationLoop();
  };

  const handleMouseLeave = () => {
    if (isCoarsePointer) {
      return;
    }
    isHoveredRef.current = false;
    startAnimationLoop();
  };

  const isTouchLive = isCoarsePointer && touchMode === 'live';

  return (
    <div
      ref={containerRef}
      data-testid="craftsman-reveal"
      data-cursor-suppress="true"
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        {
          '--rx': '50%',
          '--ry': '50%',
          '--rr': '0px',
        } as React.CSSProperties
      }
      className={`relative h-full w-full select-none overflow-hidden bg-[#121413] ${
        isCoarsePointer ? '' : 'cursor-none'
      } ${className}`.trim()}
    >
      {/* Layer 1 (Base — Always Visible): Classical Marble Craftsman Statue */}
      <img
        src="/images/craftsman-statue.png"
        alt="Classical carved marble craftsman sculpture"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
      />

      {/* Layer 2 (Reveal — Hidden by Default, Unmasked by Lerped Circular Clip-Path or Touch Toggle) */}
      <div
        data-testid="craftsman-reveal-layer"
        aria-hidden="true"
        style={
          isCoarsePointer
            ? undefined
            : {
                clipPath: 'circle(var(--rr, 0px) at var(--rx, 50%) var(--ry, 50%))',
                WebkitClipPath: 'circle(var(--rr, 0px) at var(--rx, 50%) var(--ry, 50%))',
              }
        }
        className={`pointer-events-none absolute inset-0 h-full w-full ${
          isCoarsePointer
            ? `transition-opacity duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] ${
                isTouchLive ? 'opacity-100' : 'opacity-0'
              }`
            : ''
        }`.trim()}
      >
        <img
          src="/images/craftsman-real.png"
          alt=""
          draggable={false}
          className="h-full w-full object-cover object-top"
        />
      </div>

      {/* Seamless Dark Vignette Blending All Edges Into Obsidian #121413 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_45%_42%,transparent_32%,rgba(18,20,19,0.55)_72%,#121413_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#121413]/50 via-transparent to-[#121413]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121413] via-transparent to-[#121413]/65"
      />

      {/* Desktop Viewfinder Ring + Corner Brackets + [ LIVE PRO ] Tag */}
      {!isCoarsePointer && (
        <div
          ref={lensRef}
          data-testid="craftsman-reveal-lens"
          aria-hidden="true"
          style={{
            opacity: 0,
            width: `${ACTIVE_RADIUS_PX * 2}px`,
            height: `${ACTIVE_RADIUS_PX * 2}px`,
            transform: 'translate3d(-999px, -999px, 0) translate(-50%, -50%) scale(0.25)',
          }}
          className="pointer-events-none absolute left-0 top-0 z-20 will-change-transform"
        >
          {/* Crisp 1.5px Signal Volt ring */}
          <div className="absolute inset-0 rounded-full border-[1.5px] border-[#E8EE26] shadow-[0_0_24px_rgba(232,238,38,0.16)]" />

          {/* Subtle Corner Viewfinder Brackets */}
          <span className="absolute -left-1.5 -top-1.5 h-3.5 w-3.5 border-l-[1.5px] border-t-[1.5px] border-[#E8EE26]/85" />
          <span className="absolute -right-1.5 -top-1.5 h-3.5 w-3.5 border-r-[1.5px] border-t-[1.5px] border-[#E8EE26]/85" />
          <span className="absolute -bottom-1.5 -left-1.5 h-3.5 w-3.5 border-b-[1.5px] border-l-[1.5px] border-[#E8EE26]/85" />
          <span className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 border-b-[1.5px] border-r-[1.5px] border-[#E8EE26]/85" />

          {/* Subtle center crosshair ticks */}
          <span className="absolute left-1/2 top-1.5 h-2 w-px -translate-x-1/2 bg-[#E8EE26]/65" />
          <span className="absolute bottom-1.5 left-1/2 h-2 w-px -translate-x-1/2 bg-[#E8EE26]/65" />
          <span className="absolute left-1.5 top-1/2 h-px w-2 -translate-y-1/2 bg-[#E8EE26]/65" />
          <span className="absolute right-1.5 top-1/2 h-px w-2 -translate-y-1/2 bg-[#E8EE26]/65" />

          {/* Martian Mono Live Pro Badge */}
          <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[4px] border border-[#E8EE26]/60 bg-[#121413]/90 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#E8EE26] backdrop-blur-sm">
            [ LIVE PRO ]
          </div>
        </div>
      )}

      {/* Mobile / Touch Fallback Toggle Pill (pointer: coarse) */}
      {isCoarsePointer && (
        <div className="absolute right-4 top-4 z-30">
          <button
            type="button"
            data-testid="craftsman-touch-toggle"
            aria-pressed={isTouchLive}
            onClick={() => setTouchMode((prev) => (prev === 'statue' ? 'live' : 'statue'))}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[#121413]/85 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#D6D2CA] backdrop-blur-md transition-colors hover:border-[#E8EE26]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8EE26]"
          >
            <span className={touchMode === 'statue' ? 'font-semibold text-[#E8EE26]' : 'text-[#D6D2CA]/60'}>
              STATUE
            </span>
            <span className="text-white/30" aria-hidden="true">
              /
            </span>
            <span className={touchMode === 'live' ? 'font-semibold text-[#E8EE26]' : 'text-[#D6D2CA]/60'}>
              LIVE
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
