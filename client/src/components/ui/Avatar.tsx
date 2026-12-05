export type AvatarSize = 'sm' | 'md' | 'lg';
export type AvatarVariant = 'mist' | 'slate';

export interface AvatarProps {
  name: string;
  size?: AvatarSize;
  variant?: AvatarVariant;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

const VARIANT_CLASSES: Record<AvatarVariant, string> = {
  mist: 'bg-[#EBF0F6] text-[#0F1E33] ring-1 ring-[#D5DFEC]',
  slate: 'bg-[#F1F5F9] text-[#475569] ring-1 ring-[#CBD5E1]',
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
 * Displays crisp 1-2 letter initials inside a soft mist or slate circular badge.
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
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {initials}
    </span>
  );
}
