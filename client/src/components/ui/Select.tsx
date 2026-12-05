import { useId, type SelectHTMLAttributes } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
}

export function Select({
  label,
  options,
  placeholder,
  error,
  id,
  required,
  className = '',
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = `${selectId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-medium text-[#0F172A]">
        {label}
        {required && (
          <span className="ml-1 text-[#991B1B]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <select
        id={selectId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`min-h-[44px] w-full rounded-lg border px-3.5 py-2 text-sm text-[#0F172A] shadow-sm transition-all duration-200 focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15 disabled:cursor-not-allowed disabled:bg-[#FAF9F6] ${
          error
            ? 'border-[#991B1B] focus:border-[#991B1B] focus:ring-[#991B1B]/15'
            : 'border-[#D5DFEC] bg-white hover:border-[#1B365D]/45'
        } ${className}`.trim()}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-[#991B1B]">
          {error}
        </p>
      )}
    </div>
  );
}
