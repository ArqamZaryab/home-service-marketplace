import { CalendarClock, Lock, MapPin, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Avatar, Card, CategoryIcon, StatusBadge } from '../../../components/ui';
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

  return (
    <Card className="group space-y-4 p-5 hover:border-white/25 sm:p-6">
      {/* Header with Counterpart Avatar, Name, Category, Date, and StatusBadge */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <Avatar name={counterpartName} size="md" />
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              {viewerRole === 'CUSTOMER' ? (
                <h2 className="font-display text-lg font-medium tracking-[-0.03em] text-[#FFFFFF]">
                  <Link
                    to={`/providers/${encodeURIComponent(request.provider.id)}`}
                    className="underline-offset-4 transition-colors hover:underline"
                  >
                    {request.provider.name}
                  </Link>
                </h2>
              ) : (
                <h2 className="font-display text-lg font-medium tracking-[-0.03em] text-[#FFFFFF]">
                  {request.customer.name}
                </h2>
              )}

              <span className="inline-flex items-center gap-1 rounded-full border border-[#434343]/70 bg-[#0C0C0C] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[-0.04em] text-[#D8D8D8]">
                <CategoryIcon
                  category={request.provider.category.slug || request.provider.category.name}
                  withContainer={false}
                  size="sm"
                  className="text-[#FFFFFF]"
                />
                <span>{request.provider.category.name}</span>
              </span>
            </div>

            <p className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#9A9A9A]">
              Submitted {formatDateTime(request.createdAt)}
            </p>
          </div>
        </div>

        <StatusBadge status={request.status} className="shrink-0" />
      </div>

      {/* 3-Step Animated Monochrome Progress Rail */}
      <RequestTimeline status={request.status} />

      {/* Description & Structured Details */}
      <div className="space-y-3">
        <p className="rounded-[7px] border border-[#434343]/60 bg-[#0C0C0C] px-4 py-3 text-sm leading-relaxed text-[#FFFFFF]">
          {request.serviceDescription}
        </p>

        <div className="grid grid-cols-1 gap-2.5 rounded-[7px] border border-[#434343]/50 bg-[#0C0C0C]/70 p-4 text-xs text-[#D8D8D8] sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 shrink-0 text-[#9A9A9A]" aria-hidden="true" />
            <span>
              <strong className="text-[#FFFFFF]">Preferred Time:</strong> {request.preferredTime}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-[#9A9A9A]" aria-hidden="true" />
            <span className="tabular-nums">
              <strong className="text-[#FFFFFF]">Customer Contact:</strong> {request.contactPhone}
            </span>
          </div>
          <div className="flex items-start gap-2 sm:col-span-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9A9A9A]" aria-hidden="true" />
            <span>
              <strong className="text-[#FFFFFF]">Service Address:</strong> {request.serviceAddress}
            </span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[-0.04em] text-[#9A9A9A] sm:col-span-2">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#D8D8D8]" aria-hidden="true" />
            <span>Private coordination details visible only to homeowner and assigned specialist.</span>
          </div>
        </div>
      </div>

      {/* Footer Separating Metadata & Role Actions */}
      <div className="space-y-3 pt-1">
        <div aria-hidden="true" className="editorial-divider-line" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#9A9A9A]">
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
