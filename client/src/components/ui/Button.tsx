import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'brass';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#1B365D] text-white shadow-sm shadow-[#0F1E33]/15 hover:bg-[#132847] hover:shadow-md hover:shadow-[#0F1E33]/20 focus-visible:outline-[#1B365D] disabled:bg-[#94A3B8] disabled:text-white disabled:shadow-none',
  secondary:
    'border border-[#D5DFEC] bg-white text-[#0F1E33] shadow-sm hover:border-[#1B365D]/40 hover:bg-[#EBF0F6]/70 hover:text-[#132847] focus-visible:outline-[#1B365D] disabled:border-[#E5E3DC] disabled:bg-[#FAF9F6] disabled:text-[#94A3B8]',
  danger:
    'bg-[#991B1B] text-white shadow-sm shadow-[#0F1E33]/15 hover:bg-[#7F1D1D] hover:shadow-md focus-visible:outline-[#991B1B] disabled:bg-red-300 disabled:shadow-none',
  ghost:
    'bg-transparent text-[#475569] hover:bg-[#EBF0F6]/70 hover:text-[#0F1E33] focus-visible:outline-[#1B365D] disabled:text-[#94A3B8] disabled:hover:bg-transparent',
  brass:
    'bg-[#C89B3C] text-[#0B1626] shadow-sm shadow-[#060E1C]/40 hover:bg-[#D9AD4D] hover:shadow-md focus-visible:outline-[#C89B3C] disabled:bg-[#C89B3C]/50 disabled:text-[#0B1626]/70 disabled:shadow-none',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-sm',
  md: 'min-h-[44px] px-4 py-2 text-sm',
  lg: 'min-h-[44px] px-5 py-2.5 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  type = 'button',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-200 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:active:scale-100 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...props}
    >
      {isLoading && <Spinner size="sm" />}
      <span>{children}</span>
    </button>
  );
}
