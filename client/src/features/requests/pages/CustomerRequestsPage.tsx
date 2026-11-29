import { ClipboardList } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../../../components/layout';
import { Alert, Card, Spinner } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import {
  fetchMyRequests,
  updateRequestStatus,
} from '../../../services/requests.api';
import type {
  RequestReviewSummary,
  ServiceRequest,
  UpdatableRequestStatus,
} from '../../../types/request.types';
import { RequestCard } from '../components/RequestCard';

export interface CustomerRequestsPageProps {
  renderReviewSection?: (params: {
    request: ServiceRequest;
    onReviewChanged: (nextReview: RequestReviewSummary | null) => void;
    onError: (message: string) => void;
  }) => ReactNode;
}

export function CustomerRequestsPage({ renderReviewSection }: CustomerRequestsPageProps) {
  const { token } = useAuth();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      return;
    }

    let active = true;
    setIsLoading(true);
    setErrorMessage(null);

    fetchMyRequests(token)
      .then((res) => {
        if (active) {
          setRequests(res.data.requests);
        }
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
  }, [token]);

  const handleUpdateStatus = async (
    requestId: string,
    nextStatus: UpdatableRequestStatus
  ) => {
    if (!token) {
      return;
    }
    setErrorMessage(null);
    setFeedbackMessage(null);
    setUpdatingId(requestId);

    try {
      const res = await updateRequestStatus(token, requestId, { status: nextStatus });
      setRequests((prev) =>
        prev.map((item) => (item.id === requestId ? res.data.request : item))
      );
      setFeedbackMessage('Service request status updated.');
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
    setFeedbackMessage(
      nextReview ? 'Review saved successfully.' : 'Review deleted successfully.'
    );
  };

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#D1FAE5]/75 px-3 py-1 text-xs font-semibold text-[#064E3B]">
              Customer Requests
            </span>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              My Service Requests
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Track request statuses and manage pending or accepted requests.
            </p>
          </div>
          <Link
            to="/providers"
            className="rounded-lg bg-[#047857] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#064E3B]"
          >
            Find Providers
          </Link>
        </div>

        {errorMessage && (
          <Alert variant="error" title="Action Failed">
            {errorMessage}
          </Alert>
        )}

        {feedbackMessage && (
          <Alert variant="success" title="Updated">
            {feedbackMessage}
          </Alert>
        )}

        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-600">
            <Spinner size="md" label="Loading service requests" />
            <span>Loading your requests...</span>
          </div>
        )}

        {!isLoading && !errorMessage && requests.length === 0 && (
          <Card className="py-12 text-center">
            <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D1FAE5]/65 text-[#064E3B]">
              <ClipboardList className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              No service requests yet
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
              Browse verified providers in your area to submit your first service request.
            </p>
            <div className="mt-5">
              <Link
                to="/providers"
                className="inline-flex rounded-lg bg-[#047857] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#064E3B]"
              >
                Browse Providers
              </Link>
            </div>
          </Card>
        )}

        {!isLoading && requests.length > 0 && (
          <div className="space-y-4">
            {requests.map((item) => (
              <RequestCard
                key={item.id}
                request={item}
                viewerRole="CUSTOMER"
                isUpdating={updatingId === item.id}
                onUpdateStatus={handleUpdateStatus}
                renderReviewSection={
                  item.status === 'COMPLETED' && renderReviewSection
                    ? (req) =>
                        renderReviewSection({
                          request: req,
                          onReviewChanged: (nextReview) =>
                            handleReviewChanged(req.id, nextReview),
                          onError: (msg) => {
                            setFeedbackMessage(null);
                            setErrorMessage(msg);
                          },
                        })
                    : undefined
                }
              />
            ))}
          </div>
        )}
      </div>
    </PageContainer>
  );
}
