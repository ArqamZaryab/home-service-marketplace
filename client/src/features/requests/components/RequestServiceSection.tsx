import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, useToast } from '../../../components/ui';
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
 * Self-contained request trigger and modal composed onto the provider detail sidebar.
 */
export function RequestServiceSection({
  providerId,
  providerName,
  categoryName,
}: RequestServiceSectionProps) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submittedRequestId, setSubmittedRequestId] = useState<string | null>(null);

  const handleSubmit = async (payload: CreateServiceRequestPayload) => {
    if (!isAuthenticated) {
      throw new Error('Please sign in to submit a service request.');
    }
    const res = await createServiceRequest(payload);
    setSubmittedRequestId(res.data.request.id);
    showToast({
      type: 'success',
      message: `Service request sent to ${providerName}.`,
    });
  };

  return (
    <div className="space-y-3">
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

      {isAuthenticated && user?.role === 'CUSTOMER' && (
        <Button variant="volt" className="w-full" onClick={() => setIsModalOpen(true)}>
          Request Service
        </Button>
      )}

      {isAuthenticated && user?.role !== 'CUSTOMER' && (
        <p className="rounded-[8px] border border-white/10 bg-[#121413] px-3.5 py-2.5 text-xs leading-relaxed text-[#D6D2CA]">
          Signed in as <strong className="text-[#E8EE26]">{user?.role}</strong>. Use a Homeowner account to submit service
          requests.
        </p>
      )}

      {!isAuthenticated && (
        <Link
          to="/login"
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#000000] transition-colors hover:bg-[#E5E5E5]"
        >
          Sign In to Request
        </Link>
      )}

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
