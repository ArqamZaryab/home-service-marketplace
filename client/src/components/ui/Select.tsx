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
  tone?: 'deep' | 'tonal';
}

export function Select({
  label,
  options,
  placeholder,
  error,
  tone = 'deep',
  id,
  required,
  className = '',
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = `${selectId}-error`;
  const surfaceBg = tone === 'tonal' ? 'bg-[#141414]' : 'bg-[#0C0C0C]';

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={selectId}
        className="font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#D8D8D8]"
      >
        {label}
        {required && (
          <span className="ml-1 text-[#EF4444]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <select
        id={selectId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`min-h-[44px] w-full rounded-[7px] border ${surfaceBg} px-3.5 py-2 text-sm text-[#FFFFFF] transition-colors duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#141414] disabled:text-[#737373] ${
          error
            ? 'border-[#EF4444]/80 focus:border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/20'
            : 'border-[#434343]/70 hover:border-white/35 focus:border-[#FFFFFF] focus:ring-2 focus:ring-white/20'
        } ${className}`.trim()}
        {...props}
      >
        {placeholder && (
          <option value="" className="bg-[#0C0C0C] text-[#9A9A9A]">
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-[#0C0C0C] text-[#FFFFFF]">
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-[#FCA5A5]">
          {error}
        </p>
      )}
    </div>
  );
}
