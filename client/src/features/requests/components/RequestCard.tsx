import { CalendarClock, Lock, MapPin, Phone, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Card, StatusBadge } from '../../../components/ui';
import type {
  ServiceRequest,
  UpdatableRequestStatus,
} from '../../../types/request.types';
import { formatDateTime } from '../../../utils/formatters';
import { RequestActionButtons } from './RequestActionButtons';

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
  return (
    <Card className="space-y-4 p-5 transition-all duration-200 hover:border-[#10B981]/60 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-block rounded-md bg-[#D1FAE5]/85 px-2.5 py-0.5 text-xs font-semibold text-[#064E3B]">
            {request.provider.category.name}
          </span>
          {viewerRole === 'CUSTOMER' ? (
            <h2 className="mt-2 text-lg font-bold tracking-tight text-[#0F172A]">
              <Link
                to={`/providers/${encodeURIComponent(request.provider.id)}`}
                className="underline-offset-2 transition-colors hover:text-[#047857] hover:underline"
              >
                {request.provider.name}
              </Link>
            </h2>
          ) : (
            <h2 className="mt-2 flex items-center gap-1.5 text-lg font-bold tracking-tight text-[#0F172A]">
              <User className="h-4 w-4 text-[#047857]" aria-hidden="true" />
              <span>{request.customer.name}</span>
            </h2>
          )}
          <p className="mt-0.5 text-xs text-slate-500">
            Submitted {formatDateTime(request.createdAt)}
          </p>
        </div>

        <StatusBadge status={request.status} />
      </div>

      <p className="text-sm leading-relaxed text-slate-800">
        {request.serviceDescription}
      </p>

      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 text-xs text-slate-700 sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 shrink-0 text-[#047857]" aria-hidden="true" />
          <span>
            <strong className="text-[#0F172A]">Preferred Time:</strong> {request.preferredTime}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4 shrink-0 text-[#047857]" aria-hidden="true" />
          <span>
            <strong className="text-[#0F172A]">Customer Contact:</strong> {request.contactPhone}
          </span>
        </div>
        <div className="flex items-start gap-2 sm:col-span-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" aria-hidden="true" />
          <span>
            <strong className="text-[#0F172A]">Service Address:</strong> {request.serviceAddress}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 sm:col-span-2">
          <Lock className="h-3.5 w-3.5 shrink-0 text-[#064E3B]" aria-hidden="true" />
          <span>Private coordination details visible only to customer and assigned provider.</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <span className="text-xs text-slate-500">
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
