import { Inbox } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../../../components/layout';
import { Alert, Card, Spinner } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import {
  fetchMyRequests,
  updateRequestStatus,
} from '../../../services/requests.api';
import type {
  ServiceRequest,
  UpdatableRequestStatus,
} from '../../../types/request.types';
import { RequestCard } from '../components/RequestCard';

export function ProviderRequestsPage() {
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

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#D1FAE5]/75 px-3 py-1 text-xs font-semibold text-[#064E3B]">
              Provider Requests
            </span>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              Incoming Requests
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review customer service requests and update job progress.
            </p>
          </div>
          <Link
            to="/provider/profile"
            className="rounded-lg border border-emerald-200 bg-[#D1FAE5]/50 px-4 py-2 text-sm font-semibold text-[#064E3B] transition-colors hover:bg-[#D1FAE5]"
          >
            Manage Profile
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
            <Spinner size="md" label="Loading incoming requests" />
            <span>Loading incoming requests...</span>
          </div>
        )}

        {!isLoading && !errorMessage && requests.length === 0 && (
          <Card className="py-12 text-center">
            <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D1FAE5]/65 text-[#064E3B]">
              <Inbox className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              No incoming requests yet
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
              Ensure your provider profile is complete and publicly listed so customers can reach
              out.
            </p>
            <div className="mt-5">
              <Link
                to="/provider/profile"
                className="inline-flex rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-slate-50"
              >
                Check Provider Profile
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
                viewerRole="PROVIDER"
                isUpdating={updatingId === item.id}
                onUpdateStatus={handleUpdateStatus}
              />
            ))}
          </div>
        )}
      </div>
    </PageContainer>
  );
}
