import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Textarea } from '../../../components/Textarea';
import { Alert, Button, HoldToConfirmButton, Input } from '../../../components/ui';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import { TRIONN_FAST_TRANSITION } from '../../../lib/motion';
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
  const dialogRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [serviceDescription, setServiceDescription] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [contactPhone, setContactPhone] = useState(defaultPhone ?? '');
  const [serviceAddress, setServiceAddress] = useState('');
  const [fieldErrors, setFieldErrors] = useState<RequestFormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useFocusTrap({
    isOpen,
    isLocked: isSubmitting,
    onEscape: onClose,
    containerRef: dialogRef,
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setContactPhone((prev) => prev || defaultPhone || '');
    setFieldErrors({});
    setServerError(null);
  }, [isOpen, defaultPhone]);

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

  const validateAndReport = (): boolean => {
    setServerError(null);
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return false;
    }
    setFieldErrors({});
    return true;
  };

  const submitValidatedRequest = async () => {
    if (!validateAndReport()) {
      return;
    }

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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await submitValidatedRequest();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040508]/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={TRIONN_FAST_TRANSITION}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[10px] border border-[#E8EE26]/30 bg-[#181B1A] p-6 focus:outline-none"
      >
        <div className="mb-5 border-b border-white/10 pb-4">
          <h2
            id="request-modal-title"
            className="font-display text-2xl font-medium tracking-[-0.04em] text-[#F4EFE6]"
          >
            Request Service
          </h2>
          <p className="mt-1 text-sm text-[#D6D2CA]">
            Send a {categoryName} service request to{' '}
            <strong className="text-[#F4EFE6]">{providerName}</strong>. Your address and phone are
            shared privately only with this specialist.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError && (
            <Alert variant="error" title="Submission Failed">
              {serverError}
            </Alert>
          )}

          <Textarea
            label="Service Description"
            name="serviceDescription"
            rows={3}
            placeholder="Describe the issue or task you need help with."
            value={serviceDescription}
            onChange={(e) => setServiceDescription(e.target.value)}
            error={fieldErrors.serviceDescription}
            required
            disabled={isSubmitting}
          />

          <Input
            label="Preferred Date / Time"
            name="preferredTime"
            tone="obsidian"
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
            tone="obsidian"
            placeholder="e.g., 0300-1234567"
            helperText="Shared only with the assigned provider."
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            error={fieldErrors.contactPhone}
            required
            disabled={isSubmitting}
          />

          <Textarea
            label="Private Service Address"
            name="serviceAddress"
            rows={2}
            placeholder="Enter street address and neighborhood (never shown publicly)."
            value={serviceAddress}
            onChange={(e) => setServiceAddress(e.target.value)}
            error={fieldErrors.serviceAddress}
            required
            disabled={isSubmitting}
          />

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <HoldToConfirmButton
              type="submit"
              label="Hold to Book Pro"
              completedLabel="Request Sent"
              ariaLabel="Submit Request"
              confirmVariant="volt"
              isLoading={isSubmitting}
              onBeforeHold={validateAndReport}
              onConfirm={submitValidatedRequest}
            />
          </div>
        </form>
      </motion.div>
    </div>
  );
}
