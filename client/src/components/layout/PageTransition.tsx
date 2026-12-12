import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { TRIONN_EASE } from '../../lib/motion';

export interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

/**
 * Lightweight TRIONN route transition surface (`0.3s` expo-out fade + vertical settle)
 * respecting user `prefers-reduced-motion` automatically.
 */
export function PageTransition({ children, className = '' }: PageTransitionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.3,
        ease: TRIONN_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
