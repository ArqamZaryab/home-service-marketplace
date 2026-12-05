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
      <div className="space-y-3.5">
        {/* Top row: Avatar + Name + Category on left, Availability pill on right */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <Avatar name={provider.name} size="md" />
            <div className="min-w-0">
              <h2 className="truncate font-serif-display text-base font-bold tracking-tight text-[#0F172A] sm:text-lg">
                {provider.name}
              </h2>
              <span className="mt-1 inline-flex items-center gap-1.5 rounded-md bg-[#EBF0F6] px-2 py-0.5 text-xs font-semibold text-[#0F1E33]">
                <CategoryIcon
                  category={provider.category.slug || provider.category.name}
                  withContainer={false}
                  size="sm"
                  className="text-[#1B365D]"
                />
                <span className="truncate">{provider.category.name}</span>
              </span>
            </div>
          </div>
          <StatusBadge status={provider.availabilityStatus} className="shrink-0" />
        </div>

        {/* Middle: Rating badge, Service area pill, and 2-line bio */}
        <div className="flex flex-wrap items-center gap-2">
          {provider.averageRating !== null && provider.reviewCount > 0 ? (
            <span
              className="inline-flex items-center gap-1 rounded-full border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-0.5 text-xs font-medium text-[#0F172A]"
              aria-label={`Rated ${provider.averageRating.toFixed(1)} out of 5 from ${provider.reviewCount} review${provider.reviewCount === 1 ? '' : 's'}`}
            >
              <Star className="h-3.5 w-3.5 fill-[#C89B3C] text-[#B5872B]" aria-hidden="true" />
              <span className="font-semibold tabular-nums">
                {provider.averageRating.toFixed(1)}
              </span>
              <span className="tabular-nums text-[#475569]">({provider.reviewCount})</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#CBD5E1] bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
              <Star className="h-3.5 w-3.5 text-[#C89B3C]" aria-hidden="true" />
              <span>New specialist</span>
            </span>
          )}

          <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-0.5 text-xs font-medium text-[#0F172A]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1B365D]" aria-hidden="true" />
            <span className="truncate">{provider.serviceArea}</span>
          </span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-[#475569]">
          {provider.bioDescription}
        </p>

        <p className="flex items-center gap-1.5 text-xs text-[#475569]">
          <Phone className="h-3.5 w-3.5 shrink-0 text-[#1B365D]" aria-hidden="true" />
          <span className="tabular-nums">{provider.contactPhone}</span>
        </p>
      </div>

      {/* Footer: Services summary + aligned View Profile action */}
      <div className="flex items-center justify-between gap-3 border-t border-[#E5E3DC] pt-3.5">
        <p className="min-w-0 flex-1 truncate text-xs font-medium text-[#47534E]">
          {provider.servicesOffered}
        </p>
        <Link
          to={`/providers/${encodeURIComponent(provider.id)}`}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-lg border border-[#D5DFEC] bg-[#EBF0F6]/80 px-3 py-1.5 text-xs font-semibold text-[#0F1E33] transition-colors hover:border-[#1B365D]/40 hover:bg-[#EBF0F6] sm:min-h-[36px]"
        >
          <span>View Profile</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </Card>
  );
}
