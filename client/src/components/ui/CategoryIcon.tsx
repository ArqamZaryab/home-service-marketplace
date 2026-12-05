import {
  Briefcase,
  Hammer,
  Paintbrush,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export type CategoryIconSize = 'sm' | 'md' | 'lg';
export type CategoryIconVariant = 'mist' | 'dark';

export interface CategoryIconProps {
  category: string;
  withContainer?: boolean;
  size?: CategoryIconSize;
  variant?: CategoryIconVariant;
  className?: string;
  iconClassName?: string;
}

const CONTAINER_SIZE_CLASSES: Record<CategoryIconSize, string> = {
  sm: 'h-8 w-8 rounded-lg',
  md: 'h-10 w-10 rounded-xl',
  lg: 'h-12 w-12 rounded-xl',
};

const ICON_SIZE_CLASSES: Record<CategoryIconSize, string> = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

const CATEGORY_ICON_RULES: Array<{ keywords: string[]; icon: LucideIcon }> = [
  { keywords: ['plumb'], icon: Wrench },
  { keywords: ['electr'], icon: Zap },
  { keywords: ['carpent', 'wood'], icon: Hammer },
  { keywords: ['paint'], icon: Paintbrush },
  { keywords: ['clean'], icon: Sparkles },
  { keywords: ['repair', 'appliance', 'maint'], icon: SlidersHorizontal },
];

function resolveCategoryIcon(category: string): LucideIcon {
  const normalized = category.trim().toLowerCase();
  const match = CATEGORY_ICON_RULES.find((rule) =>
    rule.keywords.some((keyword) => normalized.includes(keyword))
  );
  return match ? match.icon : Briefcase;
}

const VARIANT_CLASSES: Record<CategoryIconVariant, string> = {
  mist: 'bg-[#EBF0F6] text-[#1B365D] ring-1 ring-[#D5DFEC]',
  dark: 'bg-white/[0.08] text-[#C89B3C] ring-1 ring-[#C89B3C]/30',
};

/**
 * Maps service category slugs/names to Lucide icons with an optional mist or dark-navy container.
 */
export function CategoryIcon({
  category,
  withContainer = true,
  size = 'md',
  variant = 'mist',
  className = '',
  iconClassName = '',
}: CategoryIconProps) {
  const Icon = resolveCategoryIcon(category);

  if (!withContainer) {
    return (
      <Icon
        aria-hidden="true"
        className={`${ICON_SIZE_CLASSES[size]} shrink-0 ${className} ${iconClassName}`.trim()}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center ${VARIANT_CLASSES[variant]} ${CONTAINER_SIZE_CLASSES[size]} ${className}`.trim()}
    >
      <Icon className={`${ICON_SIZE_CLASSES[size]} ${iconClassName}`.trim()} />
    </span>
  );
}
