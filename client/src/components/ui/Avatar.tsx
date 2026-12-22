export type AvatarSize = 'sm' | 'md' | 'lg';
export type AvatarVariant = 'mist' | 'slate' | 'volt';

export interface AvatarProps {
  name: string;
  size?: AvatarSize;
  variant?: AvatarVariant;
  /** Adds the Signal Volt (#E8EE26) active user ring around the avatar. */
  activeRing?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
};

const VARIANT_CLASSES: Record<AvatarVariant, string> = {
  mist: 'bg-[#181B1A] text-[#F4EFE6] ring-1 ring-white/20',
  slate: 'bg-[#141414] text-[#D6D2CA] ring-1 ring-[#434343]',
  volt: 'bg-[#181B1A] text-[#F4EFE6] ring-[1.5px] ring-[#E8EE26] ring-offset-2 ring-offset-[#121413]',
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
 * Displays crisp 1-2 letter uppercase mono initials inside an Obsidian tonal badge,
 * optionally highlighted with a Signal Volt (#E8EE26) active ring.
 */
export function Avatar({
  name,
  size = 'md',
  variant = 'mist',
  activeRing = false,
  className = '',
}: AvatarProps) {
  const initials = extractInitials(name);
  const resolvedVariantClass = activeRing
    ? VARIANT_CLASSES.volt
    : VARIANT_CLASSES[variant];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-mono font-semibold uppercase tracking-[-0.04em] ${SIZE_CLASSES[size]} ${resolvedVariantClass} ${className}`.trim()}
    >
      {initials}
    </span>
  );
}
