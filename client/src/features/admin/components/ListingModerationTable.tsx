import { motion, useReducedMotion } from 'framer-motion';
import { Search, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { Pagination } from '../../../components/Pagination';
import {
  Avatar,
  Button,
  CategoryIcon,
  ConfirmModal,
  EmptyState,
  Input,
  Skeleton,
  StatusBadge,
  TableRowSkeleton,
} from '../../../components/ui';
import { getTradeMedia, handleImageError } from '../../../config/tradeMedia';
import { TRIONN_EASE } from '../../../lib/motion';
import type {
  AdminProviderListing,
  AdminProviderStatusFilter,
} from '../../../services/admin.api';
import type { PaginationMeta } from '../../../types/pagination.types';

export interface ListingModerationTableProps {
  providers: AdminProviderListing[];
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  searchTerm: string;
  onSearchChange: (nextSearch: string) => void;
  statusFilter: AdminProviderStatusFilter;
  onStatusFilterChange: (nextStatus: AdminProviderStatusFilter) => void;
  isLoading?: boolean;
  onToggleProviderStatus: (provider: AdminProviderListing) => Promise<void>;
}

export function ListingModerationTable({
  providers,
  pagination,
  onPageChange,
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  isLoading = false,
  onToggleProviderStatus,
}: ListingModerationTableProps) {
  const prefersReducedMotion = useReducedMotion();
  const [pendingDeactivate, setPendingDeactivate] = useState<AdminProviderListing | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleToggleClick = async (provider: AdminProviderListing) => {
    if (provider.activeStatus) {
      setPendingDeactivate(provider);
      return;
    }

    setUpdatingId(provider.id);
    try {
      await onToggleProviderStatus(provider);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!pendingDeactivate) {
      return;
    }
    const target = pendingDeactivate;
    setUpdatingId(target.id);
    try {
      await onToggleProviderStatus(target);
      setPendingDeactivate(null);
    } finally {
      setUpdatingId(null);
    }
  };

  const totalCount = pagination?.total ?? providers.length;

  return (
    <section aria-labelledby="admin-listings-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[#E8EE26]/35 bg-[#181B1A] text-[#E8EE26]">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2
              id="admin-listings-heading"
              className="font-display text-2xl font-medium tracking-[-0.04em] text-[#F4EFE6]"
            >
              Provider Listing Moderation
            </h2>
            <p className="text-sm text-[#A8A39A]">
              Soft-deactivate duplicate or inappropriate listings while preserving historical
              requests and reviews.
            </p>
          </div>
        </div>
        <span className="rounded-full border border-white/15 bg-[#181B1A] px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.02em] tabular-nums text-[#D6D2CA]">
          {providers.length} of {totalCount} shown
        </span>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-sm">
          <Input
            label="Filter Providers"
            placeholder="Search name, email, category, or area..."
            leftIcon={<Search className="h-4 w-4" />}
            tone="obsidian"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by listing status">
          {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((status) => {
            const active = statusFilter === status;
            const dotClass =
              status === 'ACTIVE'
                ? 'bg-[#22C55E]'
                : status === 'INACTIVE'
                  ? 'bg-[#EF4444]'
                  : null;

            return (
              <button
                key={status}
                type="button"
                aria-pressed={active}
                onClick={() => onStatusFilterChange(status)}
                className={`relative inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.02em] transition-colors duration-300 sm:min-h-[36px] ${
                  active
                    ? 'border-[#E8EE26] font-bold text-[#121413]'
                    : 'border-white/15 bg-[#181B1A] text-[#D6D2CA] hover:border-[#E8EE26]/50 hover:text-[#F4EFE6]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-status-pill"
                    transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: TRIONN_EASE }}
                    className="absolute inset-0 rounded-full bg-[#E8EE26]"
                  />
                )}
                {dotClass && (
                  <span
                    aria-hidden="true"
                    className={`relative z-10 h-1.5 w-1.5 rounded-full ${dotClass}`}
                  />
                )}
                <span className="relative z-10">
                  {status === 'ALL' ? 'All Listings' : status === 'ACTIVE' ? 'Active' : 'Inactive'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <div role="status" aria-live="polite" className="space-y-3">
          <span className="sr-only">Loading provider listings...</span>

          <div className="space-y-3 md:hidden">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>

          <div className="hidden overflow-hidden rounded-[7px] border border-[#434343]/60 bg-[#141414] md:block">
            <table className="min-w-full divide-y divide-[#434343]/60 text-left text-sm">
              <thead className="bg-[#141414] font-mono text-[11px] uppercase tracking-[-0.04em] text-[#9A9A9A]">
                <tr>
                  <th scope="col" className="px-4 py-3.5">
                    Provider
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Category &amp; Area
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Activity
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right">
                    Moderation
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#434343]/50 bg-[#141414]">
                <TableRowSkeleton columns={5} />
                <TableRowSkeleton columns={5} />
                <TableRowSkeleton columns={5} />
              </tbody>
            </table>
          </div>
        </div>
      ) : providers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No provider listings match the current filters"
          description="Adjust your search query or switch the status filter to inspect other provider listings."
        />
      ) : (
        <>
          {/* Mobile stacked tonal cards (< 768px) */}
          <div className="space-y-3 md:hidden">
            {providers.map((provider) => (
              <div
                key={`mobile-${provider.id}`}
                className="space-y-3 rounded-[7px] border border-[#434343]/60 bg-[#141414] p-4 transition-colors duration-300 hover:border-white/25"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <Avatar name={provider.name} size="sm" />
                    <div className="min-w-0">
                      <h3 className="break-words font-display text-sm font-medium text-[#FFFFFF]">
                        {provider.name}
                      </h3>
                      <p className="break-all text-xs text-[#9A9A9A]">{provider.email}</p>
                      <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#D8D8D8]">
                        {provider.contactPhone}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={provider.activeStatus ? 'Active' : 'Inactive'} />
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-[#434343]/40 pt-3 text-xs text-[#D8D8D8]">
                  <div className="flex items-start gap-2">
                    <CategoryIcon
                      category={provider.category.slug || provider.category.name}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <span className="block truncate font-medium text-[#FFFFFF]">
                        {provider.category.name}
                      </span>
                      <span className="truncate text-[#9A9A9A]">{provider.serviceArea}</span>
                    </div>
                  </div>
                  <div className="text-right font-mono text-[11px] uppercase tracking-[-0.04em] tabular-nums text-[#9A9A9A]">
                    <div>{provider.requestCount} requests</div>
                    <div>{provider.reviewCount} reviews</div>
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  className="min-h-[44px] w-full"
                  variant={provider.activeStatus ? 'danger' : 'secondary'}
                  isLoading={updatingId === provider.id}
                  onClick={() => void handleToggleClick(provider)}
                >
                  {provider.activeStatus ? (
                    <>
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      Deactivate
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Reactivate
                    </>
                  )}
                </Button>
              </div>
            ))}
          </div>

          {/* Desktop / tablet table (>= 768px) */}
          <div className="hidden overflow-hidden rounded-[10px] border border-white/10 bg-[#181B1A] md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/10 text-left text-sm">
                <thead className="bg-[#121413] font-mono text-[11px] uppercase tracking-[0.04em] text-[#A8A39A]">
                  <tr>
                    <th scope="col" className="px-4 py-3.5">
                      Provider
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Category &amp; Area
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Activity
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-right">
                      Moderation
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 bg-[#181B1A]">
                  {providers.map((provider) => {
                    const trade = getTradeMedia(provider.category);
                    return (
                      <tr
                        key={provider.id}
                        className="transition-colors duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:bg-[#202423]"
                      >
                        <td className="px-4 py-4 align-top">
                          <div className="flex items-start gap-3">
                            <Avatar name={provider.name} size="sm" />
                            <div className="min-w-0">
                              <div className="font-display font-medium text-[#F4EFE6]">
                                {provider.name}
                              </div>
                              <div className="text-xs text-[#A8A39A]">{provider.email}</div>
                              <div className="mt-0.5 font-mono text-[11px] tabular-nums text-[#D6D2CA]">
                                {provider.contactPhone}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 align-top">
                          <div className="flex items-start gap-2.5">
                            <div className="relative h-9 w-12 shrink-0 overflow-hidden rounded-[5px] border border-white/15 bg-[#121413]">
                              <img
                                src={trade.cover}
                                alt={trade.coverAlt}
                                loading="lazy"
                                decoding="async"
                                onError={handleImageError}
                                className="h-full w-full object-cover object-[50%_20%]"
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-[#F4EFE6]">
                                  {provider.category.name}
                                </span>
                                <span className="rounded-full border border-[#E8EE26]/35 bg-[#121413] px-2 py-0.5 font-mono text-[9px] uppercase text-[#E8EE26]">
                                  {trade.code}
                                </span>
                              </div>
                              <div className="text-xs text-[#A8A39A]">{provider.serviceArea}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 align-top font-mono text-[11px] uppercase tracking-[-0.02em] tabular-nums text-[#D6D2CA]">
                          <div>{provider.requestCount} requests</div>
                          <div>{provider.reviewCount} reviews</div>
                        </td>
                        <td className="px-4 py-4 align-top">
                          <StatusBadge status={provider.activeStatus ? 'Active' : 'Inactive'} />
                        </td>
                        <td className="px-4 py-4 text-right align-top">
                          <Button
                            type="button"
                            size="sm"
                            variant={provider.activeStatus ? 'danger' : 'secondary'}
                            isLoading={updatingId === provider.id}
                            onClick={() => void handleToggleClick(provider)}
                          >
                            {provider.activeStatus ? (
                              <>
                                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                Reactivate
                              </>
                            )}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {pagination && onPageChange && (
        <Pagination
          pagination={pagination}
          onPageChange={onPageChange}
          isLoading={isLoading}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(pendingDeactivate)}
        title="Deactivate Provider Listing"
        description={`Deactivate ${pendingDeactivate?.name ?? 'this provider'}? Their listing will be hidden from public provider search immediately, while all historical service requests and reviews remain preserved.`}
        confirmLabel="Deactivate Listing"
        confirmVariant="danger"
        isConfirming={Boolean(pendingDeactivate && updatingId === pendingDeactivate.id)}
        onConfirm={() => void handleConfirmDeactivate()}
        onCancel={() => setPendingDeactivate(null)}
      />
    </section>
  );
}
