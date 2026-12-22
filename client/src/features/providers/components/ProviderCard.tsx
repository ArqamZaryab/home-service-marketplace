import { ArrowRight, Images, MapPin, Phone, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EditorialMedia } from '../../../components/EditorialMedia';
import { Avatar, Card, CategoryIcon, StatusBadge } from '../../../components/ui';
import { getTradeMedia } from '../../../config/tradeMedia';
import { useAuth } from '../../../context/AuthContext';
import { loadProviderPortfolioPhotos } from '../../../lib/providerPortfolio';
import type { PublicProvider } from '../../../types/provider.types';

export interface ProviderCardProps {
  provider: PublicProvider;
  /** Prioritize image loading for visible above-the-fold cards. */
  priority?: boolean;
  /** Optional handler to open the slide-over trade gallery & quick-booking drawer. */
  onQuickView?: (provider: PublicProvider) => void;
}

export function ProviderCard({ provider, priority = false, onQuickView }: ProviderCardProps) {
  const { user } = useAuth();
  const trade = getTradeMedia(provider.category);
  const customPhotos = loadProviderPortfolioPhotos(provider.id);
  const coverSrc = customPhotos[0]?.src ?? trade.cover;
  const coverAlt = customPhotos[0]?.alt ?? trade.coverAlt;
  const isOwnListing = Boolean(user && user.id === provider.userId);

  return (
    <Card
      interactive
      data-testid={isOwnListing ? 'provider-card-own' : 'provider-card'}
      className={`group flex h-full flex-col justify-between overflow-hidden p-0 ${
        isOwnListing ? 'border-[#E8EE26]/50 bg-[#E8EE26]/[0.04]' : ''
      }`}
    >
      <div>
        {/* Trade-Specific Cover Visual via Reusable EditorialMedia */}
        <EditorialMedia
          src={coverSrc}
          alt={coverAlt}
          aspect="4/3"
          priority={priority}
          className="border-x-0 border-t-0"
          topOverlay={
            <>
              <span className="rounded-full border border-white/15 bg-[#121413]/85 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.03em] text-[#E8EE26] backdrop-blur-sm">
                {trade.code}
              </span>
              <StatusBadge
                status={provider.availabilityStatus}
                className="shrink-0 bg-[#121413]/85 backdrop-blur-sm"
              />
            </>
          }
          bottomOverlay={
            onQuickView ? (
              <div className="flex justify-end p-2.5">
                <button
                  type="button"
                  onClick={() => onQuickView(provider)}
                  aria-label={`Preview ${provider.name} gallery`}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-white/20 bg-[#121413]/85 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.03em] text-[#F4EFE6] backdrop-blur-md transition-colors hover:border-[#E8EE26] hover:text-[#E8EE26]"
                >
                  <Images className="h-3 w-3" aria-hidden="true" />
                  <span>Gallery</span>
                </button>
              </div>
            ) : undefined
          }
        />

        {/* Body */}
        <div className="space-y-4 p-5">
          {/* Top row: Avatar + Verified Dot + Name + Category + YOU pill if own listing */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="relative shrink-0">
                <Avatar
                  name={provider.name}
                  size="md"
                  activeRing={isOwnListing}
                  className="transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.04] motion-reduce:transform-none"
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#22C55E] ring-2 ring-[#121413]"
                />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate font-display text-lg font-medium tracking-[-0.04em] text-[#F4EFE6]">
                    {provider.name}
                  </h2>
                  {isOwnListing && (
                    <span
                      data-testid="provider-card-you-pill"
                      className="inline-flex items-center rounded-full bg-[#E8EE26] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.06em] text-[#121413]"
                    >
                      YOU
                    </span>
                  )}
                </div>
                <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[-0.03em] text-[#A8A39A]">
                  <CategoryIcon
                    category={provider.category.slug || provider.category.name}
                    withContainer={false}
                    size="sm"
                    className="text-[#E8EE26]"
                  />
                  <span className="truncate">{provider.category.name}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Rating pill, Service area pill, and 2-line bio */}
          <div className="flex flex-wrap items-center gap-2">
            {provider.averageRating !== null && provider.reviewCount > 0 ? (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#121413] px-2.5 py-0.5 font-mono text-[11px] tracking-[-0.04em] text-[#F4EFE6]"
                aria-label={`Rated ${provider.averageRating.toFixed(1)} out of 5 from ${provider.reviewCount} review${provider.reviewCount === 1 ? '' : 's'}`}
              >
                <Star className="h-3 w-3 fill-[#E8EE26] text-[#E8EE26]" aria-hidden="true" />
                <span className="font-semibold tabular-nums">
                  {provider.averageRating.toFixed(1)}
                </span>
                <span className="tabular-nums text-[#A8A39A]">({provider.reviewCount})</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#121413] px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[-0.04em] text-[#A8A39A]">
                <Star className="h-3 w-3 text-[#434343]" aria-hidden="true" />
                <span>New specialist</span>
              </span>
            )}

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#121413] px-2.5 py-0.5 font-mono text-[11px] tracking-[-0.04em] text-[#D6D2CA]">
              <MapPin className="h-3 w-3 shrink-0 text-[#E8EE26]" aria-hidden="true" />
              <span className="truncate">{provider.serviceArea}</span>
            </span>
          </div>

          <p className="line-clamp-2 text-sm leading-relaxed text-[#D6D2CA]">
            {provider.bioDescription}
          </p>

          <p className="flex items-center gap-2 font-mono text-xs tracking-[-0.04em] text-[#A8A39A]">
            <Phone className="h-3.5 w-3.5 shrink-0 text-[#A8A39A]" aria-hidden="true" />
            <span className="tabular-nums">{provider.contactPhone}</span>
          </p>
        </div>
      </div>

      {/* Footer: Hover-illuminated divider line + Services summary + Volt CTA pill */}
      <div className="space-y-3 px-5 pb-5 pt-1">
        <div aria-hidden="true" className="editorial-divider-line" />
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 flex-1 truncate font-mono text-[11px] uppercase tracking-[-0.04em] text-[#A8A39A]">
            {provider.servicesOffered}
          </p>
          <Link
            to={`/providers/${encodeURIComponent(provider.id)}`}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-[#E8EE26] px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.04em] text-[#121413] transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:bg-[#DCE31E] active:scale-[0.97] sm:min-h-[34px]"
          >
            <span>View Profile</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-0.5 motion-reduce:transform-none"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </Card>
  );
}
