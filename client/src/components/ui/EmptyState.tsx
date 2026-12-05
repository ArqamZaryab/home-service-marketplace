import type { ReactNode } from 'react';

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Centered soft-bordered empty-state card with mist navy icon halo and optional CTA slot.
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
      className={`rounded-2xl border border-dashed border-[#D5DFEC] bg-white px-6 py-10 text-center shadow-[0_1px_2px_rgba(15,30,51,0.03)] ${className}`.trim()}
    >
      <div
        aria-hidden="true"
        className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EBF0F6] text-[#1B365D] ring-1 ring-[#D5DFEC]"
      >
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-bold text-[#0F172A]">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#475569]">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
