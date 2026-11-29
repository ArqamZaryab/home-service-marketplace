import { useEffect, useId, useState, type FormEvent } from 'react';
import { Alert, Button, Input, Select } from '../../../components/ui';
import type { ServiceCategory } from '../../../types/category.types';
import type {
  AvailabilityStatus,
  ProviderOwnProfile,
  UpsertProviderProfileRequest,
} from '../../../types/provider.types';

export interface ProviderProfileFormProps {
  categories: ServiceCategory[];
  initialProfile: ProviderOwnProfile | null;
  onSave: (payload: UpsertProviderProfileRequest) => Promise<void>;
}

interface ProfileFieldErrors {
  categoryId?: string;
  bioDescription?: string;
  servicesOffered?: string;
  serviceArea?: string;
  contactPhone?: string;
  availabilityNote?: string;
}

export function ProviderProfileForm({
  categories,
  initialProfile,
  onSave,
}: ProviderProfileFormProps) {
  const bioId = useId();
  const servicesId = useId();
  const activeId = useId();

  const [categoryId, setCategoryId] = useState(initialProfile?.category.id ?? '');
  const [bioDescription, setBioDescription] = useState(
    initialProfile?.bioDescription ?? ''
  );
  const [servicesOffered, setServicesOffered] = useState(
    initialProfile?.servicesOffered ?? ''
  );
  const [serviceArea, setServiceArea] = useState(initialProfile?.serviceArea ?? '');
  const [contactPhone, setContactPhone] = useState(initialProfile?.contactPhone ?? '');
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>(
    initialProfile?.availabilityStatus ?? 'AVAILABLE'
  );
  const [availabilityNote, setAvailabilityNote] = useState(
    initialProfile?.availabilityNote ?? ''
  );
  const [activeStatus, setActiveStatus] = useState(
    initialProfile?.activeStatus ?? true
  );

  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialProfile) {
      setCategoryId(initialProfile.category.id);
      setBioDescription(initialProfile.bioDescription);
      setServicesOffered(initialProfile.servicesOffered);
      setServiceArea(initialProfile.serviceArea);
      setContactPhone(initialProfile.contactPhone);
      setAvailabilityStatus(initialProfile.availabilityStatus);
      setAvailabilityNote(initialProfile.availabilityNote ?? '');
      setActiveStatus(initialProfile.activeStatus);
    }
  }, [initialProfile]);

  const validateForm = (): ProfileFieldErrors => {
    const errors: ProfileFieldErrors = {};

    if (!categoryId) {
      errors.categoryId = 'Service category is required.';
    }
    if (bioDescription.trim().length < 10) {
      errors.bioDescription = 'Bio description must be at least 10 characters.';
    }
    if (servicesOffered.trim().length < 3) {
      errors.servicesOffered = 'Services offered is required.';
    }
    if (serviceArea.trim().length < 2) {
      errors.serviceArea = 'Service area is required.';
    }
    if (contactPhone.trim().length < 7) {
      errors.contactPhone = 'Contact phone must be at least 7 characters.';
    }
    if (availabilityNote.trim().length > 200) {
      errors.availabilityNote = 'Availability note must be 200 characters or fewer.';
    }

    return errors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await onSave({
        categoryId,
        bioDescription: bioDescription.trim(),
        servicesOffered: servicesOffered.trim(),
        serviceArea: serviceArea.trim(),
        contactPhone: contactPhone.trim(),
        availabilityStatus,
        availabilityNote: availabilityNote.trim() || null,
        activeStatus,
      });
      setSuccessMessage('Your provider profile has been saved.');
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'errors' in error) {
        const apiErr = error as {
          message?: string;
          errors?: Array<{ field: string; message: string }>;
        };
        if (apiErr.errors && apiErr.errors.length > 0) {
          const nextErrors: ProfileFieldErrors = {};
          for (const item of apiErr.errors) {
            if (
              item.field === 'categoryId' ||
              item.field === 'bioDescription' ||
              item.field === 'servicesOffered' ||
              item.field === 'serviceArea' ||
              item.field === 'contactPhone' ||
              item.field === 'availabilityNote'
            ) {
              nextErrors[item.field] = item.message;
            }
          }
          setFieldErrors(nextErrors);
        }
        setServerError(apiErr.message ?? 'Unable to save provider profile.');
      } else {
        setServerError('Unable to save provider profile. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {serverError && (
        <Alert variant="error" title="Save Failed">
          {serverError}
        </Alert>
      )}
      {successMessage && (
        <Alert variant="success" title="Profile Updated">
          {successMessage}
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Primary Service Category"
          name="categoryId"
          placeholder="Select a category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          error={fieldErrors.categoryId}
          required
          disabled={isSubmitting}
          options={categories.map((cat) => ({
            value: cat.id,
            label: cat.name,
          }))}
        />

        <Input
          label="Service Area"
          name="serviceArea"
          placeholder="e.g., DHA Phase 5, Gulberg"
          value={serviceArea}
          onChange={(e) => setServiceArea(e.target.value)}
          error={fieldErrors.serviceArea}
          required
          disabled={isSubmitting}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Business Contact Phone"
          name="contactPhone"
          type="tel"
          placeholder="e.g., 0300-1234567"
          value={contactPhone}
          onChange={(e) => setContactPhone(e.target.value)}
          error={fieldErrors.contactPhone}
          required
          disabled={isSubmitting}
        />

        <Select
          label="Availability Status"
          name="availabilityStatus"
          value={availabilityStatus}
          onChange={(e) => setAvailabilityStatus(e.target.value as AvailabilityStatus)}
          disabled={isSubmitting}
          options={[
            { value: 'AVAILABLE', label: 'Available' },
            { value: 'BUSY', label: 'Busy' },
            { value: 'UNAVAILABLE', label: 'Unavailable' },
          ]}
        />
      </div>

      <Input
        label="Availability Note (Optional)"
        name="availabilityNote"
        placeholder="e.g., Mon–Sat, 9:00 AM – 6:00 PM"
        value={availabilityNote}
        onChange={(e) => setAvailabilityNote(e.target.value)}
        error={fieldErrors.availabilityNote}
        disabled={isSubmitting}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor={servicesId} className="text-sm font-medium text-[#0F172A]">
          Services Offered <span className="ml-1 text-red-700" aria-hidden="true">*</span>
        </label>
        <textarea
          id={servicesId}
          name="servicesOffered"
          rows={2}
          placeholder="e.g., Pipe leak repair, tap installation, drain unblocking"
          value={servicesOffered}
          onChange={(e) => setServicesOffered(e.target.value)}
          aria-invalid={Boolean(fieldErrors.servicesOffered)}
          disabled={isSubmitting}
          className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#0F172A] shadow-sm transition-all duration-200 placeholder:text-slate-400 focus:border-[#047857] focus:outline-none focus:ring-4 focus:ring-[#10B981]/20 ${
            fieldErrors.servicesOffered
              ? 'border-red-600 focus:border-red-600 focus:ring-red-600/15'
              : 'border-slate-300 bg-white hover:border-slate-400'
          }`}
        />
        {fieldErrors.servicesOffered && (
          <p role="alert" className="text-xs font-medium text-red-700">
            {fieldErrors.servicesOffered}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={bioId} className="text-sm font-medium text-[#0F172A]">
          Bio &amp; Experience <span className="ml-1 text-red-700" aria-hidden="true">*</span>
        </label>
        <textarea
          id={bioId}
          name="bioDescription"
          rows={4}
          placeholder="Describe your experience, tools, and types of jobs you handle."
          value={bioDescription}
          onChange={(e) => setBioDescription(e.target.value)}
          aria-invalid={Boolean(fieldErrors.bioDescription)}
          disabled={isSubmitting}
          className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#0F172A] shadow-sm transition-all duration-200 placeholder:text-slate-400 focus:border-[#047857] focus:outline-none focus:ring-4 focus:ring-[#10B981]/20 ${
            fieldErrors.bioDescription
              ? 'border-red-600 focus:border-red-600 focus:ring-red-600/15'
              : 'border-slate-300 bg-white hover:border-slate-400'
          }`}
        />
        {fieldErrors.bioDescription && (
          <p role="alert" className="text-xs font-medium text-red-700">
            {fieldErrors.bioDescription}
          </p>
        )}
      </div>

      <label
        htmlFor={activeId}
        className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-emerald-200"
      >
        <input
          id={activeId}
          type="checkbox"
          checked={activeStatus}
          onChange={(e) => setActiveStatus(e.target.checked)}
          disabled={isSubmitting}
          className="h-4 w-4 rounded border-slate-300 accent-[#047857] focus:ring-[#10B981]"
        />
        <span>List my profile publicly in provider search results</span>
      </label>

      <div className="flex justify-end">
        <Button type="submit" isLoading={isSubmitting}>
          Save Profile
        </Button>
      </div>
    </form>
  );
}
