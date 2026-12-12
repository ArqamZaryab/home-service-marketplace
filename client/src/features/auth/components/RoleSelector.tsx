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
        className="font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#D8D8D8]"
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
              className={`relative flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[7px] border p-3.5 transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] focus-within:ring-2 focus-within:ring-white focus-within:ring-offset-2 focus-within:ring-offset-[#141414] ${
                selected
                  ? 'border-white/65 bg-[#1A1A1A]'
                  : 'border-[#434343]/60 bg-[#0C0C0C] hover:border-white/30 hover:bg-[#141414]'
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
                    ? 'border-white bg-[#FFFFFF] text-[#000000]'
                    : 'border-[#434343]/70 bg-[#141414] text-[#D8D8D8]'
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1 pr-5">
                <span className="block font-display text-sm font-semibold tracking-[-0.02em] text-[#FFFFFF]">
                  {option.title}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-[#9A9A9A]">
                  {option.description}
                </span>
              </div>
              <span
                aria-hidden="true"
                className={`absolute right-3 top-3 inline-flex h-4 w-4 items-center justify-center rounded-full border transition-colors duration-300 ${
                  selected
                    ? 'border-white bg-[#FFFFFF] text-[#000000]'
                    : 'border-[#434343] bg-transparent text-transparent'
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
