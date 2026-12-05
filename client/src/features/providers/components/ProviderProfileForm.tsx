import { useEffect, useState, type FormEvent } from 'react';
import { Textarea } from '../../../components/Textarea';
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
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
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

      {/* Section 1: Category & Bio */}
      <section className="space-y-4 rounded-xl border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:p-5">
        <div className="border-b border-[#E5E3DC] pb-2.5">
          <h2 className="font-display text-sm font-bold text-[#0F1E33]">
            1. Category &amp; Bio
          </h2>
          <p className="text-xs text-[#475569]">
            Select your primary trade and summarize your background for local homeowners.
          </p>
        </div>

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

        <Textarea
          label="Bio & Experience"
          name="bioDescription"
          rows={4}
          placeholder="Describe your experience, tools, and types of jobs you handle."
          value={bioDescription}
          onChange={(e) => setBioDescription(e.target.value)}
          error={fieldErrors.bioDescription}
          required
          disabled={isSubmitting}
        />
      </section>

      {/* Section 2: Services & Coverage Area */}
      <section className="space-y-4 rounded-xl border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:p-5">
        <div className="border-b border-[#E5E3DC] pb-2.5">
          <h2 className="font-display text-sm font-bold text-[#0F1E33]">
            2. Services &amp; Coverage Area
          </h2>
          <p className="text-xs text-[#475569]">
            List the jobs you handle and the neighborhoods you cover.
          </p>
        </div>

        <Textarea
          label="Services Offered"
          name="servicesOffered"
          rows={2}
          placeholder="e.g., Pipe leak repair, tap installation, drain unblocking"
          value={servicesOffered}
          onChange={(e) => setServicesOffered(e.target.value)}
          error={fieldErrors.servicesOffered}
          required
          disabled={isSubmitting}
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
      </section>

      {/* Section 3: Contact & Availability */}
      <section className="space-y-4 rounded-xl border border-[#E5E3DC] bg-[#FAF9F6] p-4 sm:p-5">
        <div className="border-b border-[#E5E3DC] pb-2.5">
          <h2 className="font-display text-sm font-bold text-[#0F1E33]">
            3. Contact &amp; Availability
          </h2>
          <p className="text-xs text-[#475569]">
            Set your public business contact and current scheduling status.
          </p>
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
      </section>

      <div className="flex justify-end">
        <Button type="submit" isLoading={isSubmitting}>
          Save Profile
        </Button>
      </div>
    </form>
  );
}
