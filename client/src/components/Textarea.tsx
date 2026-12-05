import { useId, type TextareaHTMLAttributes } from 'react';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export function Textarea({
  label,
  error,
  helperText,
  id,
  className = '',
  required,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const errorId = `${textareaId}-error`;
  const helperId = `${textareaId}-helper`;

  const describedBy = error ? errorId : helperText ? helperId : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={textareaId} className="text-sm font-medium text-[#0F172A]">
        {label}
        {required && (
          <span className="ml-1 text-[#991B1B]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <textarea
        id={textareaId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#0F172A] shadow-sm transition-all duration-200 placeholder:text-[#94A3B8] focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15 disabled:cursor-not-allowed disabled:bg-[#FAF9F6] ${
          error
            ? 'border-[#991B1B] focus:border-[#991B1B] focus:ring-[#991B1B]/15'
            : 'border-[#D5DFEC] bg-white hover:border-[#1B365D]/45'
        } ${className}`.trim()}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-[#991B1B]">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p id={helperId} className="text-xs text-[#475569]">
          {helperText}
        </p>
      )}
    </div>
  );
}
