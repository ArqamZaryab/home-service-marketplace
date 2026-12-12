export type AvatarSize = 'sm' | 'md' | 'lg';
export type AvatarVariant = 'mist' | 'slate';

export interface AvatarProps {
  name: string;
  size?: AvatarSize;
  variant?: AvatarVariant;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
};

const VARIANT_CLASSES: Record<AvatarVariant, string> = {
  mist: 'bg-[#1A1A1A] text-[#FFFFFF] ring-1 ring-white/20',
  slate: 'bg-[#141414] text-[#D8D8D8] ring-1 ring-[#434343]',
};

function extractInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);

  if (parts.length === 0) {
    return '?';
  }
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

/**
 * Displays crisp 1-2 letter uppercase mono initials inside a monochrome tonal badge.
 */
export function Avatar({
  name,
  size = 'md',
  variant = 'mist',
  className = '',
}: AvatarProps) {
  const initials = extractInitials(name);

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-mono font-semibold uppercase tracking-[-0.04em] ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {initials}
    </span>
  );
}
