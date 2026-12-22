import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'brass' | 'volt';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] focus-visible:outline-[#FFFFFF] disabled:bg-[#434343] disabled:text-[#A3A3A3]',
  brass:
    'bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] focus-visible:outline-[#FFFFFF] disabled:bg-[#434343] disabled:text-[#A3A3A3]',
  volt:
    'bg-[#E8EE26] text-[#121413] font-mono font-bold uppercase tracking-[0.06em] hover:bg-[#DCE31E] focus-visible:outline-[#E8EE26] disabled:bg-[#222B2E] disabled:text-[#8E989A]',
  secondary:
    'border border-white/15 bg-[#141414] text-[#FFFFFF] hover:border-white/35 hover:bg-[#1A1A1A] focus-visible:outline-[#FFFFFF] disabled:border-[#434343]/50 disabled:bg-[#0C0C0C] disabled:text-[#737373]',
  danger:
    'border border-[#EF4444]/45 bg-[#2A1112] text-[#FFFFFF] hover:border-[#EF4444]/75 hover:bg-[#7F1D1D] focus-visible:outline-[#EF4444] disabled:border-[#434343]/50 disabled:bg-[#1A1A1A] disabled:text-[#737373]',
  ghost:
    'bg-transparent text-[#D8D8D8] hover:bg-white/[0.06] hover:text-[#FFFFFF] focus-visible:outline-[#FFFFFF] disabled:text-[#737373] disabled:hover:bg-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] sm:min-h-[36px] px-4 py-1.5 text-xs',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[44px] px-6 py-3 text-base',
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
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:active:scale-100 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...props}
    >
      {isLoading && <Spinner size="sm" />}
      <span>{children}</span>
    </button>
  );
}
