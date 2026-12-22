import { CalendarClock, Lock, MapPin, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Avatar, Card, CategoryIcon, StatusBadge } from '../../../components/ui';
import { getTradeMedia, handleImageError } from '../../../config/tradeMedia';
import type {
  ServiceRequest,
  UpdatableRequestStatus,
} from '../../../types/request.types';
import { formatDateTime } from '../../../utils/formatters';
import { RequestActionButtons } from './RequestActionButtons';
import { RequestTimeline } from '../RequestTimeline';

export interface RequestCardProps {
  request: ServiceRequest;
  viewerRole: 'CUSTOMER' | 'PROVIDER';
  isUpdating?: boolean;
  onUpdateStatus: (requestId: string, nextStatus: UpdatableRequestStatus) => Promise<void>;
  renderReviewSection?: (request: ServiceRequest) => ReactNode;
}

export function RequestCard({
  request,
  viewerRole,
  isUpdating = false,
  onUpdateStatus,
  renderReviewSection,
}: RequestCardProps) {
  const counterpartName =
    viewerRole === 'CUSTOMER' ? request.provider.name : request.customer.name;
  const trade = getTradeMedia(request.provider.category);
  const isActiveJob = request.status === 'PENDING' || request.status === 'ACCEPTED';

  return (
    <Card
      className={`group space-y-4 p-5 sm:p-6 ${
        isActiveJob
          ? 'border-[#E8EE26]/50 bg-[#E8EE26]/[0.04] hover:border-[#E8EE26]/80'
          : 'border-white/10 hover:border-[#E8EE26]/35'
      }`}
    >
      {/* Header with Trade Thumbnail, Counterpart Avatar, Name, YOU owner pill, Category, and StatusBadge */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3.5">
          <div className="relative hidden h-12 w-16 shrink-0 overflow-hidden rounded-[7px] border border-white/15 bg-[#121413] sm:block">
            <img
              src={trade.cover}
              alt={trade.coverAlt}
              loading="lazy"
              decoding="async"
              onError={handleImageError}
              className="h-full w-full object-cover object-[50%_20%] transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03]"
            />
          </div>
          <Avatar name={counterpartName} size="md" className="sm:hidden" />

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              {viewerRole === 'CUSTOMER' ? (
                <h2 className="font-display text-lg font-medium tracking-[-0.03em] text-[#F4EFE6]">
                  <Link
                    to={`/providers/${encodeURIComponent(request.provider.id)}`}
                    className="underline-offset-4 transition-colors hover:text-[#E8EE26] hover:underline"
                  >
                    {request.provider.name}
                  </Link>
                </h2>
              ) : (
                <h2 className="font-display text-lg font-medium tracking-[-0.03em] text-[#F4EFE6]">
                  {request.customer.name}
                </h2>
              )}

              <span className="inline-flex items-center rounded-full bg-[#E8EE26] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.06em] text-[#121413]">
                {viewerRole === 'CUSTOMER' ? 'YOU · BOOKED' : 'YOU · ASSIGNED'}
              </span>

              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#121413] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[-0.02em] text-[#D6D2CA]">
                <CategoryIcon
                  category={request.provider.category.slug || request.provider.category.name}
                  withContainer={false}
                  size="sm"
                  className="text-[#E8EE26]"
                />
                <span>{request.provider.category.name}</span>
              </span>
            </div>

            <p className="font-mono text-[11px] uppercase tracking-[-0.03em] text-[#A8A39A]">
              {trade.code} &bull; #{request.id.slice(0, 8)} &bull; Submitted {formatDateTime(request.createdAt)}
            </p>
          </div>
        </div>

        <StatusBadge status={request.status} className="shrink-0" />
      </div>

      {/* 3-Step Animated Progress Rail */}
      <RequestTimeline status={request.status} />

      {/* Description & Structured Details */}
      <div className="space-y-3">
        <p className="rounded-[8px] border border-white/10 bg-[#121413] px-4 py-3 text-sm leading-relaxed text-[#F4EFE6]">
          {request.serviceDescription}
        </p>

        <div className="grid grid-cols-1 gap-2.5 rounded-[8px] border border-white/10 bg-[#121413]/80 p-4 text-xs text-[#D6D2CA] sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 shrink-0 text-[#E8EE26]" aria-hidden="true" />
            <span>
              <strong className="text-[#F4EFE6]">Preferred Time:</strong> {request.preferredTime}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-[#E8EE26]" aria-hidden="true" />
            <span className="tabular-nums">
              <strong className="text-[#F4EFE6]">Customer Contact:</strong> {request.contactPhone}
            </span>
          </div>
          <div className="flex items-start gap-2 sm:col-span-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E8EE26]" aria-hidden="true" />
            <span>
              <strong className="text-[#F4EFE6]">Service Address:</strong> {request.serviceAddress}
            </span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[-0.03em] text-[#A8A39A] sm:col-span-2">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#D6D2CA]" aria-hidden="true" />
            <span>Private coordination details visible only to homeowner and assigned specialist.</span>
          </div>
        </div>
      </div>

      {/* Footer Separating Metadata & Role Actions */}
      <div className="space-y-3 pt-1">
        <div aria-hidden="true" className="editorial-divider-line" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#A8A39A]">
            {viewerRole === 'CUSTOMER'
              ? `Provider contact: ${request.provider.contactPhone} (${request.provider.serviceArea})`
              : `Updated ${formatDateTime(request.updatedAt)}`}
          </span>
          <RequestActionButtons
            role={viewerRole}
            status={request.status}
            isUpdating={isUpdating}
            onUpdateStatus={(nextStatus) => onUpdateStatus(request.id, nextStatus)}
          />
        </div>
      </div>

      {renderReviewSection?.(request)}
    </Card>
  );
}
