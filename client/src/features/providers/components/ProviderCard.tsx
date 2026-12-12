import { ArrowRight, MapPin, Phone, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar, Card, CategoryIcon, StatusBadge } from '../../../components/ui';
import type { PublicProvider } from '../../../types/provider.types';

export interface ProviderCardProps {
  provider: PublicProvider;
}

export function ProviderCard({ provider }: ProviderCardProps) {
  return (
    <Card interactive className="group flex h-full flex-col justify-between gap-4 p-5">
      <div className="space-y-4">
        {/* Top row: Avatar + Name + Category on left, Availability dot pill on right */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <Avatar
              name={provider.name}
              size="md"
              className="transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.04] motion-reduce:transform-none"
            />
            <div className="min-w-0">
              <h2 className="truncate font-display text-lg font-medium tracking-[-0.04em] text-[#FFFFFF]">
                {provider.name}
              </h2>
              <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[-0.04em] text-[#9A9A9A]">
                <CategoryIcon
                  category={provider.category.slug || provider.category.name}
                  withContainer={false}
                  size="sm"
                  className="text-[#D8D8D8]"
                />
                <span className="truncate">{provider.category.name}</span>
              </span>
            </div>
          </div>
          <StatusBadge status={provider.availabilityStatus} className="shrink-0" />
        </div>

        {/* Middle: Rating pill, Service area pill, and 2-line bio */}
        <div className="flex flex-wrap items-center gap-2">
          {provider.averageRating !== null && provider.reviewCount > 0 ? (
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-[#434343]/70 bg-[#0C0C0C] px-2.5 py-0.5 font-mono text-[11px] tracking-[-0.04em] text-[#FFFFFF]"
              aria-label={`Rated ${provider.averageRating.toFixed(1)} out of 5 from ${provider.reviewCount} review${provider.reviewCount === 1 ? '' : 's'}`}
            >
              <Star className="h-3 w-3 fill-[#FFFFFF] text-[#FFFFFF]" aria-hidden="true" />
              <span className="font-semibold tabular-nums">
                {provider.averageRating.toFixed(1)}
              </span>
              <span className="tabular-nums text-[#9A9A9A]">({provider.reviewCount})</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#434343]/60 bg-[#0C0C0C] px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[-0.04em] text-[#9A9A9A]">
              <Star className="h-3 w-3 text-[#434343]" aria-hidden="true" />
              <span>New specialist</span>
            </span>
          )}

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#434343]/70 bg-[#0C0C0C] px-2.5 py-0.5 font-mono text-[11px] tracking-[-0.04em] text-[#D8D8D8]">
            <MapPin className="h-3 w-3 shrink-0 text-[#9A9A9A]" aria-hidden="true" />
            <span className="truncate">{provider.serviceArea}</span>
          </span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-[#D8D8D8]">
          {provider.bioDescription}
        </p>

        <p className="flex items-center gap-2 font-mono text-xs tracking-[-0.04em] text-[#9A9A9A]">
          <Phone className="h-3.5 w-3.5 shrink-0 text-[#9A9A9A]" aria-hidden="true" />
          <span className="tabular-nums">{provider.contactPhone}</span>
        </p>
      </div>

      {/* Footer: Hover-illuminated divider line + Services summary + Pure white CTA pill */}
      <div className="space-y-3 pt-1">
        <div aria-hidden="true" className="editorial-divider-line" />
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 flex-1 truncate font-mono text-[11px] uppercase tracking-[-0.04em] text-[#9A9A9A]">
            {provider.servicesOffered}
          </p>
          <Link
            to={`/providers/${encodeURIComponent(provider.id)}`}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-[#FFFFFF] px-4 py-1.5 text-xs font-medium text-[#000000] transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:bg-[#E5E5E5] sm:min-h-[34px]"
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
