import { Inbox } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pagination } from '../../../components/Pagination';
import { PageContainer } from '../../../components/layout';
import {
  Alert,
  Button,
  EmptyState,
  RequestCardSkeleton,
  useToast,
} from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { EditorialPage, MaskText } from '../../../lib/motion';
import { fetchMyRequests, updateRequestStatus } from '../../../services/requests.api';
import type { PaginationMeta } from '../../../types/pagination.types';
import type { ServiceRequest, UpdatableRequestStatus } from '../../../types/request.types';
import { RequestCardList } from '../components/RequestCardList';
import {
  RequestStatusTabs,
  type RequestStatusTabValue,
} from '../components/RequestStatusTabs';

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

const PROVIDER_STATUS_TOAST: Record<UpdatableRequestStatus, string> = {
  ACCEPTED: 'Service request accepted.',
  DECLINED: 'Service request declined.',
  COMPLETED: 'Service request marked as completed.',
  CANCELLED: 'Service request cancelled.',
};

export function ProviderRequestsPage() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<RequestStatusTabValue>('ALL');
  const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let active = true;
    setIsLoading(true);
    setErrorMessage(null);

    fetchMyRequests(page > 1 ? { page } : {})
      .then((res) => {
        if (!active) {
          return;
        }
        const items = Array.isArray(res?.data?.items) ? res.data.items : [];
        const meta = res?.data?.pagination ?? {
          page,
          limit: 10,
          total: items.length,
          totalPages: items.length > 0 ? 1 : 0,
          hasNextPage: false,
          hasPrevPage: page > 1,
        };

        if (items.length === 0 && page > 1) {
          setPage((prev) => Math.max(1, prev - 1));
          return;
        }

        setRequests(items);
        setPagination(meta);
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Unable to load incoming service requests.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, page]);

  const handleUpdateStatus = async (
    requestId: string,
    nextStatus: UpdatableRequestStatus
  ) => {
    if (!isAuthenticated) {
      return;
    }
    setErrorMessage(null);
    setUpdatingId(requestId);

    try {
      const res = await updateRequestStatus(requestId, { status: nextStatus });
      setRequests((prev) =>
        prev.map((item) => (item.id === requestId ? res.data.request : item))
      );
      showToast({
        type: 'success',
        message: PROVIDER_STATUS_TOAST[nextStatus],
      });
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to update service request status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredRequests =
    statusFilter === 'ALL'
      ? requests
      : requests.filter((item) => item.status === statusFilter);

  return (
    <PageContainer className="py-8 sm:py-10">
      <EditorialPage className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-5">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E8EE26]/35 bg-[#181B1A] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.04em] text-[#E8EE26]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]" aria-hidden="true" />
              Provider Requests
            </span>
            <MaskText
              as="h1"
              lines={['Incoming Requests']}
              className="mt-2 font-editorial-display text-3xl font-medium tracking-[-0.05em] text-[#F4EFE6] sm:text-4xl"
            />
            <p className="mt-1.5 text-sm text-[#D6D2CA]">
              Review homeowner service requests and update job progress.
            </p>
          </div>
          <Link
            to="/provider/profile"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#E8EE26]/45 bg-[#181B1A] px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[#E8EE26] transition-colors hover:bg-[#E8EE26] hover:text-[#121413]"
          >
            Manage Profile
          </Link>
        </div>

        <RequestStatusTabs
          selected={statusFilter}
          requests={requests}
          onSelect={setStatusFilter}
        />

        {errorMessage && (
          <Alert variant="error" title="Action Failed">
            {errorMessage}
          </Alert>
        )}

        {isLoading && (
          <div role="status" aria-live="polite" className="space-y-4">
            <span className="sr-only">Loading incoming requests...</span>
            <RequestCardSkeleton />
            <RequestCardSkeleton />
          </div>
        )}

        {!isLoading && !errorMessage && requests.length === 0 && (
          <EmptyState
            icon={<Inbox className="h-6 w-6" />}
            title="No incoming requests yet"
            description="Ensure your provider profile is complete and publicly listed so homeowners can reach out."
            action={
              <Link
                to="/provider/profile"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/20 bg-[#141414] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:border-white/40 hover:bg-[#1A1A1A]"
              >
                Check Provider Profile
              </Link>
            }
          />
        )}

        {!isLoading && !errorMessage && requests.length > 0 && (
          <div className="space-y-4">
            {statusFilter !== 'ALL' && (
              <p className="font-mono text-xs uppercase tracking-[-0.04em] text-[#9A9A9A]">
                Showing {filteredRequests.length} {statusFilter.toLowerCase()} request
                {filteredRequests.length === 1 ? '' : 's'} on the current page.
              </p>
            )}

            {filteredRequests.length === 0 ? (
              <EmptyState
                icon={<Inbox className="h-6 w-6" />}
                title="No requests match this status on the current page"
                description="Switch back to All requests or check another page below."
                action={
                  <Button variant="secondary" onClick={() => setStatusFilter('ALL')}>
                    Show All on Page
                  </Button>
                }
              />
            ) : (
              <RequestCardList
                requests={filteredRequests}
                viewerRole="PROVIDER"
                updatingId={updatingId}
                onUpdateStatus={handleUpdateStatus}
              />
            )}

            <Pagination
              pagination={pagination}
              onPageChange={(nextPage) => {
                setStatusFilter('ALL');
                setPage(nextPage);
              }}
              isLoading={isLoading}
            />
          </div>
        )}
      </EditorialPage>
    </PageContainer>
  );
}
