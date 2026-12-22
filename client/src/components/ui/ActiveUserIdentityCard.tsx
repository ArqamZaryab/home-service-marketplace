import type { ReactNode } from 'react';
import { resolveTradeMedia } from '../../config/tradeMedia';
import type { AuthUser } from '../../types/auth.types';
import { Avatar } from './Avatar';

export interface ActiveUserIdentityCardProps {
  user: AuthUser;
  /** Optional trade/category label for Provider accounts (e.g., "Plumbing"). */
  tradeCategory?: string | null;
  /** Optional secondary line or quick status summary. */
  subtitle?: string;
  /** Optional trailing action slot. */
  action?: ReactNode;
  className?: string;
}

export function formatActiveRoleBadge(
  role: AuthUser['role'],
  tradeCategory?: string | null
): string {
  if (role === 'PROVIDER') {
    if (tradeCategory && tradeCategory.trim().length > 0) {
      const trade = resolveTradeMedia(tradeCategory);
      return `[ VERIFIED PROVIDER • ${trade.roleLabel} ]`;
    }
    return '[ VERIFIED PROVIDER ]';
  }
  if (role === 'ADMIN') {
    return '[ ADMIN ]';
  }
  return '[ CUSTOMER ]';
}

/**
 * Prominent Obsidian & Signal Volt identity card highlighting the currently authenticated
 * account with a #E8EE26 active avatar ring, live status dot, YOU pill, and Martian Mono role badge.
 */
export function ActiveUserIdentityCard({
  user,
  tradeCategory,
  subtitle,
  action,
  className = '',
}: ActiveUserIdentityCardProps) {
  const roleBadge = formatActiveRoleBadge(user.role, tradeCategory);
  const tradeMedia = tradeCategory ? resolveTradeMedia(tradeCategory) : null;

  return (
    <div
      data-testid="active-user-identity-card"
      className={`relative flex flex-col justify-between gap-4 overflow-hidden rounded-[10px] border border-[#E8EE26]/50 bg-[#181B1A] px-4 py-3.5 before:pointer-events-none before:absolute before:inset-0 before:bg-[#E8EE26]/[0.04] sm:flex-row sm:items-center sm:px-5 ${className}`.trim()}
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="relative shrink-0">
          <Avatar name={user.name} size="md" activeRing />
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#22C55E] ring-2 ring-[#121413]"
          />
        </div>

        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate font-display text-base font-medium tracking-[-0.03em] text-[#F4EFE6]">
              {user.name}
            </span>
            <span
              data-testid="active-user-you-pill"
              className="inline-flex items-center rounded-full bg-[#E8EE26] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#121413]"
            >
              YOU
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8EE26]/35 bg-[#121413] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.02em] text-[#E8EE26]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]"
              />
              <span>{roleBadge}</span>
            </span>
            {tradeMedia && (
              <span className="hidden rounded-full border border-white/10 bg-[#121413] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.02em] text-[#D6D2CA] sm:inline-flex">
                {tradeMedia.tradeCode}
              </span>
            )}
          </div>
          <p className="truncate font-mono text-[11px] tracking-[-0.02em] text-[#A8A39A]">
            {subtitle ?? `Signed in as ${user.email}`}
          </p>
        </div>
      </div>

      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}
