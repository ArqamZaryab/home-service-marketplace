import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CalendarClock, MapPin, Pencil, Phone, X } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Avatar, CategoryIcon, StarRating, StatusBadge } from '../../../components/ui';
import { getTradeMedia, handleImageError } from '../../../config/tradeMedia';
import { useAuth } from '../../../context/AuthContext';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import { TRIONN_EASE } from '../../../lib/motion';
import type { PublicProvider } from '../../../types/provider.types';
import { RequestServiceSection } from '../../requests/components/RequestServiceSection';
import { TradePortfolioGallery } from './TradePortfolioGallery';

export interface ProviderDetailDrawerProps {
  provider: PublicProvider | null;
  onClose: () => void;
}

/**
 * Slide-over detail drawer invoked from ProviderSearchPage cards, showcasing the provider's
 * trade cover, 4:3 work gallery strip, active-user YOU highlight, and direct booking action.
 */
export function ProviderDetailDrawer({ provider, onClose }: ProviderDetailDrawerProps) {
  const { user } = useAuth();
  const drawerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useFocusTrap({
    isOpen: Boolean(provider),
    onEscape: onClose,
    containerRef: drawerRef,
  });

  const trade = provider ? getTradeMedia(provider.category) : null;
  const isOwnListing = Boolean(provider && user && user.id === provider.userId);

  return (
    <AnimatePresence>
      {provider && trade && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#0B0D0C]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="provider-drawer-title"
          data-testid="provider-detail-drawer"
        >
          {/* Backdrop click-to-dismiss */}
          <button
            type="button"
            aria-label="Close provider preview"
            onClick={onClose}
            className="flex-1 cursor-default bg-transparent"
          />

          <motion.div
            ref={drawerRef}
            tabIndex={-1}
            initial={prefersReducedMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? undefined : { x: '100%' }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.36, ease: TRIONN_EASE }}
            className={`relative flex h-full w-full max-w-xl flex-col overflow-y-auto border-l bg-[#121413] text-[#F4EFE6] shadow-2xl focus:outline-none ${
              isOwnListing ? 'border-[#E8EE26]/50' : 'border-white/10'
            }`}
          >
            {/* Trade Cover Header */}
            <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden border-b border-white/10 bg-[#181B1A]">
              <img
                src={trade.cover}
                alt={trade.coverAlt}
                loading="eager"
                onError={handleImageError}
                className="h-full w-full object-cover object-[50%_20%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#121413] via-[#121413]/45 to-[#121413]/25"
              />

              <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#E8EE26]/45 bg-[#121413]/85 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-[#E8EE26] backdrop-blur-md">
                    {trade.tradeCode}
                  </span>
                  {isOwnListing && (
                    <span className="rounded-full bg-[#E8EE26] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#121413]">
                      YOU
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-white/20 bg-[#121413]/85 text-[#F4EFE6] backdrop-blur-md transition-colors hover:border-[#E8EE26] hover:text-[#E8EE26]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={provider.name} size="lg" activeRing={isOwnListing} />
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.02em] text-[#D6D2CA]">
                      <CategoryIcon
                        category={provider.category.slug || provider.category.name}
                        withContainer={false}
                        size="sm"
                        className="text-[#E8EE26]"
                      />
                      <span className="truncate">{provider.category.name}</span>
                    </span>
                    <h2
                      id="provider-drawer-title"
                      className="truncate font-display text-2xl font-medium tracking-[-0.04em] text-[#F4EFE6]"
                    >
                      {provider.name}
                    </h2>
                  </div>
                </div>
                <StatusBadge status={provider.availabilityStatus} className="shrink-0" />
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-3">
                <StarRating
                  rating={provider.averageRating}
                  reviewCount={provider.reviewCount}
                  className="tabular-nums"
                />
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#181B1A] px-2.5 py-1 font-mono text-[11px] text-[#D6D2CA]">
                  <MapPin className="h-3.5 w-3.5 text-[#E8EE26]" aria-hidden="true" />
                  <span>{provider.serviceArea}</span>
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#D6D2CA]">{provider.bioDescription}</p>

              {provider.availabilityNote && (
                <div className="flex items-start gap-2 rounded-[8px] border border-white/10 bg-[#181B1A] px-3.5 py-2.5 text-xs text-[#D6D2CA]">
                  <CalendarClock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E8EE26]" aria-hidden="true" />
                  <span>
                    <strong className="text-[#F4EFE6]">Schedule:</strong> {provider.availabilityNote}
                  </span>
                </div>
              )}

              {/* Direct Phone + Booking Action */}
              <div className="space-y-3 rounded-[10px] border border-white/10 bg-[#181B1A]/90 p-4">
                <a
                  href={`tel:${provider.contactPhone}`}
                  className="flex min-h-[44px] items-center gap-3 rounded-[8px] border border-white/10 bg-[#121413] px-3.5 py-2 font-mono text-sm font-medium text-[#F4EFE6] transition-colors hover:border-[#E8EE26]/50"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#E8EE26]" aria-hidden="true" />
                  <span className="tabular-nums">{provider.contactPhone}</span>
                </a>

                {isOwnListing ? (
                  <Link
                    to="/provider/profile"
                    onClick={onClose}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#E8EE26] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.06em] text-[#121413] transition-colors hover:bg-[#DCE31E]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit My Profile &amp; Portfolio</span>
                  </Link>
                ) : (
                  <RequestServiceSection
                    providerId={provider.id}
                    providerName={provider.name}
                    categoryName={provider.category.name}
                  />
                )}
              </div>

              {/* Dedicated Trade Work Gallery Strip */}
              <TradePortfolioGallery
                providerKey={provider.id}
                category={provider.category}
                isOwnProfile={isOwnListing}
                compact
              />

              <div className="pt-1">
                <Link
                  to={`/providers/${encodeURIComponent(provider.id)}`}
                  onClick={onClose}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-[#181B1A] px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.04em] text-[#F4EFE6] transition-colors hover:border-[#E8EE26] hover:text-[#E8EE26]"
                >
                  <span>Open Full Profile &amp; Reviews</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
