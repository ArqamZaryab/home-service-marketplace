import { useEffect, useId, useState, type FormEvent } from 'react';
import { Alert, Button, Input } from '../../../components/ui';
import { ApiClientError } from '../../../services/httpClient';
import type { CreateServiceRequestPayload } from '../../../types/request.types';

export interface RequestFormModalProps {
  isOpen: boolean;
  providerId: string;
  providerName: string;
  categoryName: string;
  defaultPhone?: string | null;
  onClose: () => void;
  onSubmit: (payload: CreateServiceRequestPayload) => Promise<void>;
}

interface RequestFormErrors {
  serviceDescription?: string;
  preferredTime?: string;
  contactPhone?: string;
  serviceAddress?: string;
}

/**
 * Modal form enabling authenticated Customers to submit a service request (FR-07, FR-12).
 */
export function RequestFormModal({
  isOpen,
  providerId,
  providerName,
  categoryName,
  defaultPhone,
  onClose,
  onSubmit,
}: RequestFormModalProps) {
  const descriptionId = useId();
  const addressId = useId();

  const [serviceDescription, setServiceDescription] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [contactPhone, setContactPhone] = useState(defaultPhone ?? '');
  const [serviceAddress, setServiceAddress] = useState('');
  const [fieldErrors, setFieldErrors] = useState<RequestFormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setContactPhone((prev) => prev || defaultPhone || '');
    setFieldErrors({});
    setServerError(null);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, defaultPhone, isSubmitting, onClose]);

  if (!isOpen) {
    return null;
  }

  const validateForm = (): RequestFormErrors => {
    const errors: RequestFormErrors = {};

    if (serviceDescription.trim().length < 10) {
      errors.serviceDescription = 'Service description must be at least 10 characters.';
    }
    if (preferredTime.trim().length < 3) {
      errors.preferredTime = 'Preferred time is required.';
    }
    if (contactPhone.trim().length < 7) {
      errors.contactPhone = 'Contact phone must be at least 7 characters.';
    }
    if (serviceAddress.trim().length < 5) {
      errors.serviceAddress = 'Service address must be at least 5 characters.';
    }

    return errors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await onSubmit({
        providerId,
        serviceDescription: serviceDescription.trim(),
        preferredTime: preferredTime.trim(),
        contactPhone: contactPhone.trim(),
        serviceAddress: serviceAddress.trim(),
      });
      setServiceDescription('');
      setPreferredTime('');
      setServiceAddress('');
      onClose();
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        if (error.errors && error.errors.length > 0) {
          const nextErrors: RequestFormErrors = {};
          for (const item of error.errors) {
            if (
              item.field === 'serviceDescription' ||
              item.field === 'preferredTime' ||
              item.field === 'contactPhone' ||
              item.field === 'serviceAddress'
            ) {
              nextErrors[item.field] = item.message;
            }
          }
          setFieldErrors(nextErrors);
        }
        setServerError(error.message);
      } else {
        setServerError('Unable to submit service request. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-5 border-b border-slate-100 pb-4">
          <h2 id="request-modal-title" className="text-xl font-bold tracking-tight text-[#0F172A]">
            Request Service
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Send a {categoryName} service request to <strong className="text-[#0F172A]">{providerName}</strong>. Your
            address and phone are shared privately only with this provider.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError && (
            <Alert variant="error" title="Submission Failed">
              {serverError}
            </Alert>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor={descriptionId} className="text-sm font-medium text-[#0F172A]">
              Service Description{' '}
              <span className="ml-1 text-red-700" aria-hidden="true">
                *
              </span>
            </label>
            <textarea
              id={descriptionId}
              name="serviceDescription"
              rows={3}
              placeholder="Describe the issue or task you need help with."
              value={serviceDescription}
              onChange={(e) => setServiceDescription(e.target.value)}
              aria-invalid={Boolean(fieldErrors.serviceDescription)}
              disabled={isSubmitting}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#0F172A] shadow-sm transition-all duration-200 placeholder:text-slate-400 focus:border-[#047857] focus:outline-none focus:ring-4 focus:ring-[#10B981]/20 ${
                fieldErrors.serviceDescription
                  ? 'border-red-600 focus:border-red-600 focus:ring-red-600/15'
                  : 'border-slate-300 bg-white hover:border-slate-400'
              }`}
            />
            {fieldErrors.serviceDescription && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {fieldErrors.serviceDescription}
              </p>
            )}
          </div>

          <Input
            label="Preferred Date / Time"
            name="preferredTime"
            placeholder="e.g., Tomorrow 10:00 AM - 12:00 PM"
            value={preferredTime}
            onChange={(e) => setPreferredTime(e.target.value)}
            error={fieldErrors.preferredTime}
            required
            disabled={isSubmitting}
          />

          <Input
            label="Private Contact Phone"
            name="contactPhone"
            type="tel"
            placeholder="e.g., 0300-1234567"
            helperText="Shared only with the assigned provider."
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            error={fieldErrors.contactPhone}
            required
            disabled={isSubmitting}
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor={addressId} className="text-sm font-medium text-[#0F172A]">
              Private Service Address{' '}
              <span className="ml-1 text-red-700" aria-hidden="true">
                *
              </span>
            </label>
            <textarea
              id={addressId}
              name="serviceAddress"
              rows={2}
              placeholder="Enter street address and neighborhood (never shown publicly)."
              value={serviceAddress}
              onChange={(e) => setServiceAddress(e.target.value)}
              aria-invalid={Boolean(fieldErrors.serviceAddress)}
              disabled={isSubmitting}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#0F172A] shadow-sm transition-all duration-200 placeholder:text-slate-400 focus:border-[#047857] focus:outline-none focus:ring-4 focus:ring-[#10B981]/20 ${
                fieldErrors.serviceAddress
                  ? 'border-red-600 focus:border-red-600 focus:ring-red-600/15'
                  : 'border-slate-300 bg-white hover:border-slate-400'
              }`}
            />
            {fieldErrors.serviceAddress && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {fieldErrors.serviceAddress}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Submit Request
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
