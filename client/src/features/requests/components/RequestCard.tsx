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
import { RequestStatusStepper } from './RequestStatusStepper';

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
    <Card className="space-y-4 p-5 transition-colors hover:border-[#1B365D]/40 sm:p-6">
      {/* Header with Counterpart Avatar, Name, Category, Date, and StatusBadge */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <Avatar name={counterpartName} size="md" />
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              {viewerRole === 'CUSTOMER' ? (
                <h2 className="font-serif-display text-lg font-bold tracking-tight text-[#0F172A]">
                  <Link
                    to={`/providers/${encodeURIComponent(request.provider.id)}`}
                    className="underline-offset-2 transition-colors hover:text-[#1B365D] hover:underline"
                  >
                    {request.provider.name}
                  </Link>
                </h2>
              ) : (
                <h2 className="font-serif-display text-lg font-bold tracking-tight text-[#0F172A]">
                  {request.customer.name}
                </h2>
              )}

              <span className="inline-flex items-center gap-1 rounded-md bg-[#EBF0F6] px-2 py-0.5 text-xs font-semibold text-[#0F1E33]">
                <CategoryIcon
                  category={request.provider.category.slug || request.provider.category.name}
                  withContainer={false}
                  size="sm"
                  className="text-[#1B365D]"
                />
                <span>{request.provider.category.name}</span>
              </span>
            </div>

            <p className="text-xs text-[#475569]">
              Submitted {formatDateTime(request.createdAt)}
            </p>
          </div>
        </div>

        <StatusBadge status={request.status} className="shrink-0" />
      </div>

      {/* 3-Step Visual Progress Tracker */}
      <RequestStatusStepper status={request.status} />

      {/* Description & Structured Details */}
      <div className="space-y-3">
        <p className="rounded-xl border border-[#E5E3DC] bg-white px-4 py-3 text-sm leading-relaxed text-[#0F172A]">
          {request.serviceDescription}
        </p>

        <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#E5E3DC] bg-[#FAF9F6] p-4 text-xs text-[#475569] sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 shrink-0 text-[#1B365D]" aria-hidden="true" />
            <span>
              <strong className="text-[#0F172A]">Preferred Time:</strong> {request.preferredTime}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-[#1B365D]" aria-hidden="true" />
            <span className="tabular-nums">
              <strong className="text-[#0F172A]">Customer Contact:</strong> {request.contactPhone}
            </span>
          </div>
          <div className="flex items-start gap-2 sm:col-span-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1B365D]" aria-hidden="true" />
            <span>
              <strong className="text-[#0F172A]">Service Address:</strong> {request.serviceAddress}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#475569] sm:col-span-2">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#0F1E33]" aria-hidden="true" />
            <span>Private coordination details visible only to homeowner and assigned specialist.</span>
          </div>
        </div>
      </div>

      {/* Footer Separating Metadata & Role Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E3DC] pt-3.5">
        <span className="text-xs text-[#475569]">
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

      {renderReviewSection?.(request)}
    </Card>
  );
}
