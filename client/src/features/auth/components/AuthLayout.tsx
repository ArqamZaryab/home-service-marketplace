import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { Wrench } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { EditorialImage } from '../../../components/ui';
import { getCategoryMedia } from '../../../lib/categoryMedia';
import { TRIONN_EASE, TRIONN_TRANSITION } from '../../../lib/motion';

export interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  activeTab?: 'login' | 'register';
  linkState?: unknown;
}

interface FloatingFrameConfig {
  slug: string;
  positionClass: string;
  sizeClass: string;
  baseRotate: number;
  rotateDrift: number;
  depthX: number;
  depthY: number;
  floatX: [number, number, number, number, number];
  floatY: [number, number, number, number, number];
  floatDuration: number;
  floatDelay: number;
  delay: number;
  depthLayer: 'outer' | 'background';
  idleOpacityClass: string;
}

const FLOATING_FRAMES: readonly FloatingFrameConfig[] = [
  {
    slug: 'plumbing',
    positionClass: 'left-[2%] top-[9%] xl:left-[4%] xl:top-[9%]',
    sizeClass: 'w-[260px] h-[340px] xl:w-[320px] xl:h-[420px]',
    baseRotate: -1,
    rotateDrift: 0.6,
    depthX: 14,
    depthY: 11,
    floatX: [0, 6, 0, -5, 0],
    floatY: [0, -12, 0, 8, 0],
    floatDuration: 11.4,
    floatDelay: 0.2,
    delay: 0.06,
    depthLayer: 'outer',
    idleOpacityClass: 'opacity-80',
  },
  {
    slug: 'electrical',
    positionClass: 'right-[2%] top-[10%] xl:right-[4%] xl:top-[10%]',
    sizeClass: 'w-[260px] h-[340px] xl:w-[320px] xl:h-[420px]',
    baseRotate: 1,
    rotateDrift: 0.6,
    depthX: -14,
    depthY: 12,
    floatX: [0, -6, 0, 5, 0],
    floatY: [0, 11, 0, -9, 0],
    floatDuration: 12.8,
    floatDelay: 1.1,
    delay: 0.1,
    depthLayer: 'outer',
    idleOpacityClass: 'opacity-80',
  },
  {
    slug: 'carpentry',
    positionClass: 'left-[20%] top-[4%] xl:left-[23%] xl:top-[5%]',
    sizeClass: 'w-[340px] h-[230px] xl:w-[420px] xl:h-[270px]',
    baseRotate: 0,
    rotateDrift: 0.5,
    depthX: 9,
    depthY: 13,
    floatX: [0, 5, 0, -4, 0],
    floatY: [0, -10, 0, 9, 0],
    floatDuration: 13.6,
    floatDelay: 0.7,
    delay: 0.14,
    depthLayer: 'background',
    idleOpacityClass: 'opacity-55 blur-[1px]',
  },
  {
    slug: 'painting',
    positionClass: 'left-[3%] bottom-[4%] xl:left-[5%] xl:bottom-[5%]',
    sizeClass: 'w-[340px] h-[230px] xl:w-[400px] xl:h-[260px]',
    baseRotate: 1,
    rotateDrift: 0.5,
    depthX: 12,
    depthY: -12,
    floatX: [0, 5, 0, -6, 0],
    floatY: [0, 12, 0, -8, 0],
    floatDuration: 10.6,
    floatDelay: 1.7,
    delay: 0.18,
    depthLayer: 'outer',
    idleOpacityClass: 'opacity-75',
  },
  {
    slug: 'cleaning',
    positionClass: 'left-1/2 -ml-[180px] bottom-[-2%] xl:-ml-[220px] xl:bottom-[2%]',
    sizeClass: 'w-[360px] h-[230px] xl:w-[440px] xl:h-[270px]',
    baseRotate: 0,
    rotateDrift: 0.4,
    depthX: -8,
    depthY: -10,
    floatX: [0, -5, 0, 5, 0],
    floatY: [0, -10, 0, 10, 0],
    floatDuration: 13.2,
    floatDelay: 0.4,
    delay: 0.22,
    depthLayer: 'background',
    idleOpacityClass: 'opacity-60',
  },
  {
    slug: 'repairs',
    positionClass: 'right-[3%] bottom-[4%] xl:right-[5%] xl:bottom-[5%]',
    sizeClass: 'w-[340px] h-[230px] xl:w-[420px] xl:h-[270px]',
    baseRotate: -1,
    rotateDrift: 0.5,
    depthX: -14,
    depthY: -14,
    floatX: [0, -6, 0, 4, 0],
    floatY: [0, 12, 0, -9, 0],
    floatDuration: 11.2,
    floatDelay: 2.0,
    delay: 0.26,
    depthLayer: 'outer',
    idleOpacityClass: 'opacity-85',
  },
] as const;

interface SpatialPhotoFrameProps {
  config: FloatingFrameConfig;
  smoothX: MotionValue<number>;
  smoothY: MotionValue<number>;
  prefersReducedMotion: boolean | null;
}

function SpatialPhotoFrame({
  config,
  smoothX,
  smoothY,
  prefersReducedMotion,
}: SpatialPhotoFrameProps) {
  const media = getCategoryMedia(config.slug);
  const translateX = useTransform(smoothX, [-1, 1], [-config.depthX, config.depthX]);
  const translateY = useTransform(smoothY, [-1, 1], [-config.depthY, config.depthY]);

  return (
    <motion.figure
      style={prefersReducedMotion ? undefined : { x: translateX, y: translateY }}
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.55, delay: config.delay, ease: TRIONN_EASE }}
      data-depth-layer={config.depthLayer}
      className={`pointer-events-auto absolute ${config.positionClass} ${config.sizeClass} ${
        config.depthLayer === 'background' ? 'z-0' : 'z-10'
      }`}
    >
      <motion.div
        animate={
          prefersReducedMotion
            ? { rotate: config.baseRotate, x: 0, y: 0 }
            : {
                x: config.floatX,
                y: config.floatY,
                rotate: [
                  config.baseRotate,
                  config.baseRotate + config.rotateDrift,
                  config.baseRotate,
                  config.baseRotate - config.rotateDrift,
                  config.baseRotate,
                ],
              }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                duration: config.floatDuration,
                delay: config.floatDelay,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
        className={`group relative h-full w-full overflow-hidden rounded-[12px] border border-white/12 bg-[#141414] transition-[opacity,filter,border-color] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] hover:border-white/35 hover:opacity-100 hover:blur-0 ${config.idleOpacityClass}`}
      >
        <EditorialImage
          src={media.imageSrc}
          alt={media.alt}
          loading="eager"
          containerClassName="h-full w-full"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040508]/90 via-[#040508]/20 to-transparent"
        />

        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 p-3.5">
          <span className="inline-flex items-center rounded-full border border-white/15 bg-[#040508]/75 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[-0.04em] text-[#FFFFFF] backdrop-blur-md">
            {media.index} / {media.label}
          </span>
        </figcaption>
      </motion.div>
    </motion.figure>
  );
}

/**
 * Full-viewport (`min-h-screen`), centered TRIONN spatial gallery auth stage framed by
 * oversized monochrome-to-color architectural craft photography.
 */
export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
  activeTab,
  linkState,
}: AuthLayoutProps) {
  const prefersReducedMotion = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 110, damping: 26, mass: 0.65 });
  const smoothY = useSpring(pointerY, { stiffness: 110, damping: 26, mass: 0.65 });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || window.innerWidth === 0 || window.innerHeight === 0) {
        return;
      }
      const normalizedX = (event.clientX / window.innerWidth - 0.5) * 2;
      const normalizedY = (event.clientY / window.innerHeight - 0.5) * 2;
      pointerX.set(Math.max(-1, Math.min(1, normalizedX)));
      pointerY.set(Math.max(-1, Math.min(1, normalizedY)));
    };

    const handlePointerReset = () => {
      pointerX.set(0);
      pointerY.set(0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('blur', handlePointerReset);
    document.documentElement.addEventListener('mouseleave', handlePointerReset);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('blur', handlePointerReset);
      document.documentElement.removeEventListener('mouseleave', handlePointerReset);
    };
  }, [pointerX, pointerY, prefersReducedMotion]);

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#0C0C0C] text-[#D8D8D8]">
      {/* Subtle Ambient Wide Visual for Mobile & Small Viewports (< lg) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 bottom-8 z-0 overflow-hidden rounded-[12px] opacity-25 lg:hidden"
      >
        <div className="relative aspect-[16/9] w-full">
          <img
            src="/images/hero-craft.jpg"
            alt=""
            className="h-full w-full object-cover grayscale contrast-125 brightness-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0C] via-[#0C0C0C]/55 to-[#0C0C0C]" />
        </div>
      </div>

      {/* Oversized Architectural Photo Gallery Framing Edges & Layered Behind/Below Card (Desktop lg+) */}
      <div
        aria-hidden="true"
        data-testid="spatial-photo-frames"
        className="pointer-events-none absolute inset-0 z-10 hidden lg:block"
      >
        {FLOATING_FRAMES.map((frame) => (
          <SpatialPhotoFrame
            key={frame.slug}
            config={frame}
            smoothX={smoothX}
            smoothY={smoothY}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </div>

      {/* Radial Dark Depth Scrim between Gallery (z-10) and Auth Card (z-20) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[15] bg-[radial-gradient(circle_at_center,rgba(12,12,12,0.82)_0%,rgba(12,12,12,0.35)_52%,rgba(12,12,12,0.75)_100%)]"
      />

      {/* Minimal Floating Top Bar */}
      <header className="relative z-30 flex w-full items-center justify-between gap-4 px-4 py-4 sm:px-8 sm:py-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border border-white/15 bg-[#141414] text-[#FFFFFF]">
            <Wrench className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="truncate font-display text-base font-medium tracking-[-0.04em] text-[#FFFFFF] sm:text-lg">
            Home Service Marketplace
          </span>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-[#434343]/70 bg-[#141414]/80 px-3.5 py-1.5 backdrop-blur-md sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#D8D8D8]">
            06 TRADES &bull; VERIFIED LOCAL PROS
          </span>
        </div>
      </header>

      {/* Dead-Center Floating Dark-Glass Auth Card Stage */}
      <main className="relative z-20 flex flex-1 items-center justify-center px-4 py-6 sm:px-6">
        <motion.section
          id="auth-panel"
          data-testid="auth-stage-card"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={TRIONN_TRANSITION}
          className="relative mx-auto w-full max-w-[440px] rounded-[12px] border border-white/12 bg-[#141414]/85 p-6 shadow-2xl backdrop-blur-2xl sm:p-8"
        >
          {activeTab && (
            <div
              role="navigation"
              aria-label="Authentication Mode"
              className="mb-6 grid grid-cols-2 rounded-full border border-[#434343]/70 bg-[#0C0C0C] p-1"
            >
              <Link
                to="/login"
                state={linkState}
                className={`relative inline-flex min-h-[44px] items-center justify-center rounded-full font-mono text-xs font-medium uppercase tracking-[-0.04em] transition-colors duration-300 ${
                  activeTab === 'login'
                    ? 'text-[#000000]'
                    : 'text-[#D8D8D8] hover:text-[#FFFFFF]'
                }`}
              >
                {activeTab === 'login' && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: TRIONN_EASE }}
                    className="absolute inset-0 rounded-full bg-[#FFFFFF]"
                  />
                )}
                <span className="relative z-10">Sign In</span>
              </Link>
              <Link
                to="/register"
                state={linkState}
                className={`relative inline-flex min-h-[44px] items-center justify-center rounded-full font-mono text-xs font-medium uppercase tracking-[-0.04em] transition-colors duration-300 ${
                  activeTab === 'register'
                    ? 'text-[#000000]'
                    : 'text-[#D8D8D8] hover:text-[#FFFFFF]'
                }`}
              >
                {activeTab === 'register' && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: TRIONN_EASE }}
                    className="absolute inset-0 rounded-full bg-[#FFFFFF]"
                  />
                )}
                <span className="relative z-10">Create Account</span>
              </Link>
            </div>
          )}

          <div className="mb-6 border-b border-[#434343]/50 pb-4">
            <h1 className="font-display text-2xl font-medium tracking-[-0.04em] text-[#FFFFFF] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#D8D8D8]">{subtitle}</p>
          </div>

          {children}

          {footer && (
            <div className="mt-6 border-t border-[#434343]/50 pt-4 text-center text-sm text-[#D8D8D8]">
              {footer}
            </div>
          )}
        </motion.section>
      </main>

      {/* Minimal Bottom Bar */}
      <footer className="relative z-20 flex flex-col items-center justify-between gap-1 border-t border-[#434343]/30 px-4 py-3 text-center font-mono text-[10px] uppercase tracking-[-0.04em] text-[#9A9A9A] sm:flex-row sm:px-8">
        <p>Sign in required to browse specialists and manage requests.</p>
        <p>Home Service Marketplace</p>
      </footer>
    </div>
  );
}
