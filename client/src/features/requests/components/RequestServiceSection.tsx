import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { createServiceRequest } from '../../../services/requests.api';
import type { CreateServiceRequestPayload } from '../../../types/request.types';
import { RequestFormModal } from './RequestFormModal';

export interface RequestServiceSectionProps {
  providerId: string;
  providerName: string;
  categoryName: string;
}

/**
 * Self-contained request trigger and modal composed onto the provider detail view.
 */
export function RequestServiceSection({
  providerId,
  providerName,
  categoryName,
}: RequestServiceSectionProps) {
  const { user, token, isAuthenticated } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submittedRequestId, setSubmittedRequestId] = useState<string | null>(null);

  const handleSubmit = async (payload: CreateServiceRequestPayload) => {
    if (!token) {
      throw new Error('Please sign in to submit a service request.');
    }
    const res = await createServiceRequest(token, payload);
    setSubmittedRequestId(res.data.request.id);
  };

  return (
    <div className="space-y-4">
      {submittedRequestId && (
        <Alert variant="success" title="Service Request Submitted">
          Your request has been sent to <strong>{providerName}</strong> with status{' '}
          <strong>Pending</strong>.{' '}
          <Link
            to="/requests"
            className="font-semibold underline underline-offset-2"
          >
            View My Requests
          </Link>
        </Alert>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-900/[0.03] sm:p-6">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">
            Need this service?
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {isAuthenticated && user?.role === 'CUSTOMER'
              ? 'Submit a service request with your preferred time and private contact details.'
              : isAuthenticated && user?.role === 'PROVIDER'
                ? 'Signed in as a Service Provider. Switch to a Customer account to send requests.'
                : 'Sign in with a Customer account to send a service request.'}
          </p>
        </div>

        {isAuthenticated && user?.role === 'CUSTOMER' && (
          <Button onClick={() => setIsModalOpen(true)}>Request Service</Button>
        )}

        {!isAuthenticated && (
          <Link
            to="/login"
            className="rounded-lg bg-[#047857] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#064E3B]"
          >
            Sign In to Request
          </Link>
        )}
      </div>

      <RequestFormModal
        isOpen={isModalOpen}
        providerId={providerId}
        providerName={providerName}
        categoryName={categoryName}
        defaultPhone={user?.phone}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
