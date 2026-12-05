import { Search, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { Pagination } from '../../../components/Pagination';
import {
  Avatar,
  Button,
  Card,
  CategoryIcon,
  ConfirmModal,
  EmptyState,
  Input,
  Skeleton,
  StatusBadge,
  TableRowSkeleton,
} from '../../../components/ui';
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
    <Card className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DC] pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF0F6] text-[#1B365D] ring-1 ring-[#D5DFEC]">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-serif-display text-lg font-bold text-[#0F172A]">
              Provider Listing Moderation
            </h2>
            <p className="text-xs text-[#475569]">
              Soft-deactivate duplicate or inappropriate listings while preserving historical
              requests and reviews.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-semibold tabular-nums text-[#475569]">
          {providers.length} of {totalCount} shown
        </span>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-sm">
          <Input
            label="Filter Providers"
            placeholder="Search name, email, category, or area..."
            leftIcon={<Search className="h-4 w-4" />}
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by listing status">
          {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => onStatusFilterChange(status)}
              className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:min-h-[36px] ${
                statusFilter === status
                  ? 'bg-[#0F1E33] text-[#FAF9F6]'
                  : 'border border-[#E5E3DC] bg-white text-[#475569] hover:border-[#D5DFEC] hover:bg-[#EBF0F6] hover:text-[#0F1E33]'
              }`}
            >
              {status === 'ALL' ? 'All Listings' : status === 'ACTIVE' ? 'Active' : 'Inactive'}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div role="status" aria-live="polite" className="space-y-3">
          <span className="sr-only">Loading provider listings...</span>

          <div className="space-y-3 md:hidden">
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>

          <div className="hidden overflow-hidden rounded-xl border border-[#E5E3DC] md:block">
            <table className="min-w-full divide-y divide-[#E5E3DC] text-left text-sm">
              <thead className="bg-[#FAF9F6] text-xs font-semibold uppercase tracking-wide text-[#475569]">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Provider
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Category &amp; Area
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Activity
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Moderation
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white">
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
          {/* Mobile stacked cards (< 768px) */}
          <div className="space-y-3 md:hidden">
            {providers.map((provider) => (
              <div
                key={`mobile-${provider.id}`}
                className="space-y-3 rounded-xl border border-[#E5E3DC] bg-[#FAF9F6] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <Avatar name={provider.name} size="sm" />
                    <div className="min-w-0">
                      <h3 className="break-words text-sm font-semibold text-[#0F172A]">
                        {provider.name}
                      </h3>
                      <p className="break-all text-xs text-[#475569]">{provider.email}</p>
                      <p className="mt-0.5 text-xs tabular-nums text-[#475569]">
                        {provider.contactPhone}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={provider.activeStatus ? 'Active' : 'Inactive'} />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-[#475569]">
                  <div className="flex items-start gap-2">
                    <CategoryIcon
                      category={provider.category.slug || provider.category.name}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <span className="block truncate font-medium text-[#0F1E33]">
                        {provider.category.name}
                      </span>
                      <span className="truncate">{provider.serviceArea}</span>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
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
          <div className="hidden overflow-hidden rounded-xl border border-[#E5E3DC] md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#E5E3DC] text-left text-sm">
                <thead className="bg-[#FAF9F6] text-xs font-semibold uppercase tracking-wider text-[#475569]">
                  <tr>
                    <th scope="col" className="px-4 py-3">
                      Provider
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Category &amp; Area
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Activity
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Moderation
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E3DC] bg-white">
                  {providers.map((provider) => (
                    <tr key={provider.id} className="transition-colors hover:bg-[#EBF0F6]/45">
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-start gap-3">
                          <Avatar name={provider.name} size="sm" />
                          <div className="min-w-0">
                            <div className="font-semibold text-[#0F172A]">{provider.name}</div>
                            <div className="text-xs text-[#475569]">{provider.email}</div>
                            <div className="mt-0.5 text-xs tabular-nums text-[#475569]">
                              {provider.contactPhone}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-start gap-2.5">
                          <CategoryIcon
                            category={provider.category.slug || provider.category.name}
                            size="sm"
                          />
                          <div>
                            <div className="font-medium text-[#0F1E33]">
                              {provider.category.name}
                            </div>
                            <div className="text-xs text-[#475569]">{provider.serviceArea}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs tabular-nums text-[#475569]">
                        <div>{provider.requestCount} requests</div>
                        <div>{provider.reviewCount} reviews</div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <StatusBadge status={provider.activeStatus ? 'Active' : 'Inactive'} />
                      </td>
                      <td className="px-4 py-3.5 text-right align-top">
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
                  ))}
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
    </Card>
  );
}
