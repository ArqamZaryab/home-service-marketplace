import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  surface?: 'light' | 'dark';
}

export function Input({
  label,
  error,
  helperText,
  leftIcon,
  surface = 'light',
  id,
  className = '',
  required,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const describedBy = error ? errorId : helperText ? helperId : undefined;
  const isDark = surface === 'dark';

  const inputThemeClasses = isDark
    ? `auth-dark-input text-[#FAF9F6] placeholder:text-[#94A3B8] focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/20 disabled:bg-[#0B1626]/60 disabled:text-[#94A3B8] ${
        error
          ? 'border-[#F87171] bg-[#0B1626] focus:border-[#F87171] focus:ring-[#F87171]/20'
          : 'border-[#C89B3C]/25 bg-[#0B1626] hover:border-[#C89B3C]/50'
      }`
    : `text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B365D] focus:ring-2 focus:ring-[#1B365D]/15 disabled:bg-[#FAF9F6] ${
        error
          ? 'border-[#991B1B] focus:border-[#991B1B] focus:ring-[#991B1B]/15'
          : 'border-[#D5DFEC] bg-white hover:border-[#1B365D]/45'
      }`;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className={`text-sm font-medium ${isDark ? 'text-[#E2E8F0]' : 'text-[#0F172A]'}`}
      >
        {label}
        {required && (
          <span
            className={`ml-1 ${isDark ? 'text-[#FCA5A5]' : 'text-[#991B1B]'}`}
            aria-hidden="true"
          >
            *
          </span>
        )}
      </label>
      <div className="relative flex items-center">
        {leftIcon && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-3.5 inline-flex items-center ${
              isDark ? 'text-[#94A3B8]' : 'text-[#475569]'
            }`}
          >
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`min-h-[44px] w-full rounded-lg border px-3.5 py-2 text-sm shadow-sm transition-all duration-200 focus:outline-none disabled:cursor-not-allowed ${
            leftIcon ? 'pl-10' : ''
          } ${inputThemeClasses} ${className}`.trim()}
          {...props}
        />
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className={`text-xs font-medium ${isDark ? 'text-[#FCA5A5]' : 'text-[#991B1B]'}`}
        >
          {error}
        </p>
      )}
      {!error && helperText && (
        <p id={helperId} className={`text-xs ${isDark ? 'text-[#CBD5E1]' : 'text-[#475569]'}`}>
          {helperText}
        </p>
      )}
    </div>
  );
}
