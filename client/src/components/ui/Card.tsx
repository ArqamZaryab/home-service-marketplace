import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  interactive?: boolean;
}

export function Card({
  children,
  interactive = false,
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      className={`surface-tonal p-5 ${
        interactive ? 'surface-tonal-interactive' : ''
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
