import { ClipboardList } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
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
import type {
  RequestReviewSummary,
  ServiceRequest,
  UpdatableRequestStatus,
} from '../../../types/request.types';
import { RequestCardList } from '../components/RequestCardList';
import {
  RequestStatusTabs,
  type RequestStatusTabValue,
} from '../components/RequestStatusTabs';

export interface CustomerRequestsPageProps {
  renderReviewSection?: (params: {
    request: ServiceRequest;
    onReviewChanged: (nextReview: RequestReviewSummary | null) => void;
    onError: (message: string) => void;
  }) => ReactNode;
}

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

export function CustomerRequestsPage({ renderReviewSection }: CustomerRequestsPageProps) {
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
              : 'Unable to load your service requests.'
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
        message:
          nextStatus === 'CANCELLED'
            ? 'Service request cancelled.'
            : 'Service request status updated.',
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

  const handleReviewChanged = (
    requestId: string,
    nextReview: RequestReviewSummary | null
  ) => {
    setErrorMessage(null);
    setRequests((prev) =>
      prev.map((item) =>
        item.id === requestId ? { ...item, review: nextReview } : item
      )
    );
    showToast({
      type: 'success',
      message: nextReview ? 'Review saved successfully.' : 'Review deleted successfully.',
    });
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
              Customer Requests
            </span>
            <MaskText
              as="h1"
              lines={['My Service Requests']}
              className="mt-2 font-editorial-display text-3xl font-medium tracking-[-0.05em] text-[#F4EFE6] sm:text-4xl"
            />
            <p className="mt-1.5 text-sm text-[#D6D2CA]">
              Follow every job from initial inquiry through completion and homeowner review.
            </p>
          </div>
          <Link
            to="/providers"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#E8EE26] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.05em] text-[#121413] transition-colors hover:bg-[#DCE31E]"
          >
            Find Providers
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
            <span className="sr-only">Loading service requests...</span>
            <RequestCardSkeleton />
            <RequestCardSkeleton />
          </div>
        )}

        {!isLoading && !errorMessage && requests.length === 0 && (
          <EmptyState
            icon={<ClipboardList className="h-6 w-6" />}
            title="No service requests yet"
            description="No service requests yet. Find a local specialist to book your first visit."
            action={
              <Link
                to="/providers"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#000000] transition-colors hover:bg-[#E5E5E5]"
              >
                Browse Providers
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
                icon={<ClipboardList className="h-6 w-6" />}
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
                viewerRole="CUSTOMER"
                updatingId={updatingId}
                onUpdateStatus={handleUpdateStatus}
                renderReviewSection={
                  renderReviewSection
                    ? (req) =>
                        req.status === 'COMPLETED'
                          ? renderReviewSection({
                              request: req,
                              onReviewChanged: (nextReview) =>
                                handleReviewChanged(req.id, nextReview),
                              onError: (msg) => setErrorMessage(msg),
                            })
                          : null
                    : undefined
                }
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
