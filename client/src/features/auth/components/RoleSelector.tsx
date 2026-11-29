import { Briefcase, User } from 'lucide-react';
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
    title: 'Customer',
    description: 'Find local providers and request home services.',
    icon: User,
  },
  {
    value: 'PROVIDER',
    title: 'Service Provider',
    description: 'Offer your services and manage customer requests.',
    icon: Briefcase,
  },
];

export function RoleSelector({ value, onChange, disabled = false }: RoleSelectorProps) {
  return (
    <fieldset className="flex flex-col gap-2" disabled={disabled}>
      <legend className="text-sm font-medium text-[#0F172A]">
        Account Type <span className="text-red-700" aria-hidden="true">*</span>
      </legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ROLE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const selected = value === option.value;
          return (
            <label
              key={option.value}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all duration-200 ${
                selected
                  ? 'border-[#047857] bg-[#D1FAE5]/45 ring-2 ring-[#10B981]/30'
                  : 'border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50'
              } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`.trim()}
            >
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="mt-1 h-4 w-4 accent-[#047857] focus:ring-[#10B981]"
              />
              <div className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-[#0F172A]">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-md ${
                      selected
                        ? 'bg-[#D1FAE5] text-[#064E3B]'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  {option.title}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-slate-600">
                  {option.description}
                </span>
              </div>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
