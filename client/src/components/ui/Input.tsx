import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  surface?: 'light' | 'dark';
  tone?: 'deep' | 'tonal' | 'obsidian';
}

export function Input({
  label,
  error,
  helperText,
  leftIcon,
  surface: _surface = 'dark',
  tone = 'deep',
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
  const isObsidian = tone === 'obsidian';
  const surfaceBg = isObsidian
    ? 'bg-[#121413]'
    : tone === 'tonal'
      ? 'bg-[#141414]'
      : 'bg-[#0C0C0C]';

  const stateClasses = error
    ? `border-[#EF4444]/80 ${surfaceBg} focus:border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/20`
    : isObsidian
      ? `border-white/10 ${surfaceBg} hover:border-white/25 focus:border-[#E8EE26] focus:ring-2 focus:ring-[#E8EE26]/25`
      : `border-[#434343]/70 ${surfaceBg} hover:border-white/35 focus:border-[#FFFFFF] focus:ring-2 focus:ring-white/20`;

  const inputAutofillClass = isObsidian ? 'obsidian-field-input' : 'dark-field-input';
  const labelColorClass = isObsidian ? 'text-[#D6D2CA]' : 'text-[#D8D8D8]';

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className={`font-mono text-xs font-medium uppercase tracking-[-0.04em] ${labelColorClass}`}
      >
        {label}
        {required && (
          <span className="ml-1 text-[#EF4444]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="relative flex items-center">
        {leftIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 inline-flex items-center text-[#8A8A8A]"
          >
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`${inputAutofillClass} min-h-[44px] w-full rounded-[7px] border px-3.5 py-2 text-sm text-[#FFFFFF] placeholder:text-[#737373] transition-colors duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#141414] disabled:text-[#737373] ${
            leftIcon ? 'pl-10' : ''
          } ${stateClasses} ${className}`.trim()}
          {...props}
        />
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-[#FCA5A5]">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p
          id={helperId}
          className="font-mono text-[11px] tracking-[-0.02em] text-[#9A9A9A]"
        >
          {helperText}
        </p>
      )}
    </div>
  );
}
