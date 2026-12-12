import type { ReactNode } from 'react';

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Centered dark monochrome empty-state panel with graphite dashed hairline and CTA slot.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`rounded-[7px] border border-dashed border-[#434343] bg-[#141414] px-6 py-10 text-center ${className}`.trim()}
    >
      <div
        aria-hidden="true"
        className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#1A1A1A] text-[#FFFFFF]"
      >
        {icon}
      </div>
      <h3 className="mt-4 font-display text-xl font-medium tracking-[-0.04em] text-[#FFFFFF]">
        {title}
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#D8D8D8]">
        {description}
      </p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
