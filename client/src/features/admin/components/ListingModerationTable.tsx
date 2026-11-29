import { ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button, Card, ConfirmModal, Input } from '../../../components/ui';
import type { AdminProviderListing } from '../../../services/admin.api';

export interface ListingModerationTableProps {
  providers: AdminProviderListing[];
  onToggleProviderStatus: (provider: AdminProviderListing) => Promise<void>;
}

type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

export function ListingModerationTable({
  providers,
  onToggleProviderStatus,
}: ListingModerationTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [pendingDeactivate, setPendingDeactivate] = useState<AdminProviderListing | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredProviders = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return providers.filter((provider) => {
      if (statusFilter === 'ACTIVE' && !provider.activeStatus) {
        return false;
      }
      if (statusFilter === 'INACTIVE' && provider.activeStatus) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        provider.name.toLowerCase().includes(query) ||
        provider.email.toLowerCase().includes(query) ||
        provider.category.name.toLowerCase().includes(query) ||
        provider.serviceArea.toLowerCase().includes(query)
      );
    });
  }, [providers, searchTerm, statusFilter]);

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

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#064E3B]">
            <Users className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">
              Provider Listing Moderation
            </h2>
            <p className="text-xs text-slate-600">
              Soft-deactivate duplicate or inappropriate listings while preserving historical
              requests and reviews.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          {filteredProviders.length} shown
        </span>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-sm">
          <Input
            label="Filter Providers"
            placeholder="Search name, email, category, or area..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by listing status">
          {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                statusFilter === status
                  ? 'bg-[#064E3B] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {status === 'ALL' ? 'All Listings' : status === 'ACTIVE' ? 'Active' : 'Inactive'}
            </button>
          ))}
        </div>
      </div>

      {filteredProviders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] p-6 text-center text-sm text-slate-600">
          No provider listings match the current filters.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200/80">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Provider
                </th>
                <th scope="col" className="px-4 py-3">
                  Category & Area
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
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredProviders.map((provider) => (
                <tr key={provider.id} className="transition-colors hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 align-top">
                    <div className="font-semibold text-[#0F172A]">{provider.name}</div>
                    <div className="text-xs text-slate-600">{provider.email}</div>
                    <div className="mt-0.5 text-xs text-slate-500">{provider.contactPhone}</div>
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <div className="font-medium text-[#064E3B]">{provider.category.name}</div>
                    <div className="text-xs text-slate-600">{provider.serviceArea}</div>
                  </td>
                  <td className="px-4 py-3.5 align-top text-xs text-slate-600">
                    <div>{provider.requestCount} requests</div>
                    <div>{provider.reviewCount} reviews</div>
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        provider.activeStatus
                          ? 'bg-[#D1FAE5] text-[#064E3B]'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {provider.activeStatus ? 'Active' : 'Deactivated'}
                    </span>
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
