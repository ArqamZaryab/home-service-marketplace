import { Briefcase, Check, User } from 'lucide-react';
import type { RegisterRole } from '../../../types/auth.types';

export interface RoleSelectorProps {
  value: RegisterRole;
  onChange: (role: RegisterRole) => void;
  disabled?: boolean;
}

const ROLE_OPTIONS: Array<{
  value: RegisterRole;
  title: string;
  description: string;
  icon: typeof User;
}> = [
  {
    value: 'CUSTOMER',
    title: 'Homeowner',
    description: 'Book trusted specialists, track requests, and publish verified reviews.',
    icon: User,
  },
  {
    value: 'PROVIDER',
    title: 'Service Specialist',
    description: 'List your craft, manage availability, and accept neighborhood jobs.',
    icon: Briefcase,
  },
];

export function RoleSelector({ value, onChange, disabled = false }: RoleSelectorProps) {
  return (
    <fieldset className="flex flex-col gap-2" disabled={disabled}>
      <legend
        id="account-type-legend"
        className="font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#D6D2CA]"
      >
        Account Type <span className="text-[#EF4444]" aria-hidden="true">*</span>
      </legend>
      <div
        role="radiogroup"
        aria-labelledby="account-type-legend"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        {ROLE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const selected = value === option.value;
          return (
            <label
              key={option.value}
              className={`relative flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[7px] border p-3.5 transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] focus-within:ring-2 focus-within:ring-[#E8EE26] focus-within:ring-offset-2 focus-within:ring-offset-[#181B1A] ${
                selected
                  ? 'border-[#E8EE26]/80 bg-[#222B2E]/65'
                  : 'border-white/10 bg-[#121413] hover:border-white/25 hover:bg-[#1A1F1E]'
              } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`.trim()}
            >
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border transition-colors duration-300 ${
                  selected
                    ? 'border-[#E8EE26] bg-[#E8EE26] text-[#121413]'
                    : 'border-white/10 bg-[#181B1A] text-[#D6D2CA]'
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1 pr-5">
                <span className="block font-display text-sm font-semibold tracking-[-0.02em] text-[#F4F1EA]">
                  {option.title}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-[#D6D2CA]/70">
                  {option.description}
                </span>
              </div>
              <span
                aria-hidden="true"
                className={`absolute right-3 top-3 inline-flex h-4 w-4 items-center justify-center rounded-full border transition-colors duration-300 ${
                  selected
                    ? 'border-[#E8EE26] bg-[#E8EE26] text-[#121413]'
                    : 'border-white/20 bg-transparent text-transparent'
                }`}
              >
                <Check className="h-2.5 w-2.5" />
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
