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
    description: 'Find local pros, request visits, and share honest reviews.',
    icon: User,
  },
  {
    value: 'PROVIDER',
    title: 'Service Specialist',
    description: 'Publish your profile, set availability, and manage jobs.',
    icon: Briefcase,
  },
];

export function RoleSelector({ value, onChange, disabled = false }: RoleSelectorProps) {
  return (
    <fieldset className="flex flex-col gap-2" disabled={disabled}>
      <legend id="account-type-legend" className="text-sm font-medium text-[#E2E8F0]">
        Account Type <span className="text-[#FCA5A5]" aria-hidden="true">*</span>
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
              className={`relative flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all duration-200 focus-within:ring-2 focus-within:ring-[#C89B3C] focus-within:ring-offset-2 focus-within:ring-offset-[#12233B] ${
                selected
                  ? 'border-[#C89B3C] bg-[#1B365D]/75 shadow-sm shadow-black/25'
                  : 'border-white/15 bg-[#0B1626]/75 hover:border-[#C89B3C]/50 hover:bg-[#162B49]/75'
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
                className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  selected
                    ? 'bg-[#C89B3C] text-[#0B1626]'
                    : 'bg-white/10 text-[#CBD5E1]'
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1 pr-5">
                <span className="block text-sm font-semibold text-[#FAF9F6]">
                  {option.title}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-[#CBD5E1]">
                  {option.description}
                </span>
              </div>
              <span
                aria-hidden="true"
                className={`absolute right-3 top-3 inline-flex h-5 w-5 items-center justify-center rounded-full border ${
                  selected
                    ? 'border-[#C89B3C] bg-[#C89B3C] text-[#0B1626]'
                    : 'border-white/25 bg-transparent text-transparent'
                }`}
              >
                <Check className="h-3 w-3" />
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
