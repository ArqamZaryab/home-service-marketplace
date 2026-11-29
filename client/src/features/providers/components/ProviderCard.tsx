import { ArrowRight, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, StarRating } from '../../../components/ui';
import type { PublicProvider } from '../../../types/provider.types';
import { AvailabilityBadge } from './AvailabilityBadge';

export interface ProviderCardProps {
  provider: PublicProvider;
}

export function ProviderCard({ provider }: ProviderCardProps) {
  return (
    <Card className="group flex flex-col justify-between gap-4 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:shadow-md hover:shadow-emerald-950/[0.06]">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="inline-block rounded-md bg-[#D1FAE5]/80 px-2.5 py-0.5 text-xs font-semibold text-[#064E3B]">
              {provider.category.name}
            </span>
            <h2 className="mt-2 text-lg font-bold tracking-tight text-[#0F172A]">
              {provider.name}
            </h2>
          </div>
          <AvailabilityBadge status={provider.availabilityStatus} />
        </div>

        <p className="text-sm leading-relaxed text-slate-700">
          {provider.servicesOffered}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
            {provider.serviceArea}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
            {provider.contactPhone}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
        <StarRating rating={provider.averageRating} reviewCount={provider.reviewCount} />
        <Link
          to={`/providers/${encodeURIComponent(provider.id)}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-[#047857] underline-offset-2 transition-colors hover:text-[#064E3B] hover:underline"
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
