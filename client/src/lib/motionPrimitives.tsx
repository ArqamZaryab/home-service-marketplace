import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type Transition,
} from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';

/**
 * Decisive TRIONN architectural expo-out easing curve: fast start, clean editorial settle.
 */
export const TRIONN_EASE = [0.19, 1, 0.22, 1] as const;

export const TRIONN_TRANSITION: Transition = {
  duration: 0.42,
  ease: TRIONN_EASE,
};

export const TRIONN_FAST_TRANSITION: Transition = {
  duration: 0.32,
  ease: TRIONN_EASE,
};

export interface MaskTextProps {
  lines: string[];
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
}

/**
 * TRIONN-style clipped line-by-line text reveal using GPU translateY inside overflow-hidden masks.
 */
export function MaskText({
  lines,
  as = 'h1',
  className = '',
  lineClassName = '',
  delay = 0,
  stagger = 0.07,
}: MaskTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const Tag = as;

  return (
    <Tag className={className}>
      {lines.map((line, index) => (
        <span key={`${line}-${index}`} className="block overflow-hidden">
          <motion.span
            className={`block ${lineClassName}`.trim()}
            initial={prefersReducedMotion ? false : { y: '105%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.48,
              delay: prefersReducedMotion ? 0 : delay + index * stagger,
              ease: TRIONN_EASE,
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export interface KineticMarqueeProps {
  items: readonly string[];
  separator?: string;
  className?: string;
  speedSeconds?: number;
}

/**
 * Continuous monochrome horizontal ticker that respects prefers-reduced-motion cleanly.
 */
export function KineticMarquee({
  items,
  separator = '✦',
  className = '',
  speedSeconds = 26,
}: KineticMarqueeProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);

  const trackContent = (
    <div className="flex shrink-0 items-center gap-6 pr-6">
      {items.map((item, idx) => (
        <span
          key={`${item}-${idx}`}
          className="inline-flex items-center gap-6 whitespace-nowrap font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#D8D8D8]"
        >
          <span>{item}</span>
          <span aria-hidden="true" className="text-[#434343]">
            {separator}
          </span>
        </span>
      ))}
    </div>
  );

  if (prefersReducedMotion) {
    return (
      <div
        className={`flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-[#434343]/50 py-3 ${className}`.trim()}
      >
        {items.map((item) => (
          <span
            key={item}
            className="inline-flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#D8D8D8]"
          >
            <span>{item}</span>
            <span aria-hidden="true" className="text-[#434343]">
              {separator}
            </span>
          </span>
        ))}
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={`relative overflow-hidden border-y border-[#434343]/50 py-3 ${className}`.trim()}
    >
      <motion.div
        className="flex w-max"
        animate={isPaused ? undefined : { x: ['0%', '-50%'] }}
        transition={{
          repeat: Infinity,
          repeatType: 'loop',
          duration: speedSeconds,
          ease: 'linear',
        }}
      >
        {trackContent}
        <div aria-hidden="true" className="flex shrink-0">
          {trackContent}
        </div>
      </motion.div>
    </div>
  );
}

export interface InteractiveRowProps {
  children: ReactNode;
  className?: string;
  showTopDivider?: boolean;
}

/**
 * TRIONN-style hover-illuminated 1px graphite divider row with subtle horizontal shift.
 */
export function InteractiveRow({
  children,
  className = '',
  showTopDivider = false,
}: InteractiveRowProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={`editorial-row group relative transition-colors duration-300 ${className}`.trim()}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={TRIONN_FAST_TRANSITION}
    >
      {showTopDivider && <div aria-hidden="true" className="editorial-divider-line" />}
      <div className="transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-1 motion-reduce:transform-none">
        {children}
      </div>
      <div aria-hidden="true" className="editorial-divider-line" />
    </motion.div>
  );
}

export interface EditorialPageProps {
  children: ReactNode;
  className?: string;
}

/**
 * Fast 0.35s page entrance wrapper for route changes.
 */
export function EditorialPage({ children, className = '' }: EditorialPageProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={TRIONN_FAST_TRANSITION}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface AnimatedNumberProps {
  value: number;
  className?: string;
}

/**
 * Snappy tabular count-up display numeral for KPI figures.
 */
export function AnimatedNumber({ value, className = '' }: AnimatedNumberProps) {
  const prefersReducedMotion = useReducedMotion();
  const motionValue = useMotionValue(value);
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(value);
      return;
    }

    const controls = animate(motionValue, value, {
      duration: 0.45,
      ease: TRIONN_EASE,
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });

    return () => {
      controls.stop();
    };
  }, [value, motionValue, prefersReducedMotion]);

  return <span className={className}>{displayValue}</span>;
}

export const editorialContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.04,
    },
  },
};

export const editorialItemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: TRIONN_FAST_TRANSITION,
  },
};
