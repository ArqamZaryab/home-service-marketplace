import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { Textarea } from '../../../components/Textarea';
import { Alert, Button, Input, Select } from '../../../components/ui';
import { TRIONN_EASE } from '../../../lib/motion';
import type { ServiceCategory } from '../../../types/category.types';
import type {
  AvailabilityStatus,
  ProviderOwnProfile,
  UpsertProviderProfileRequest,
} from '../../../types/provider.types';

export interface ProviderProfileFormProps {
  categories: ServiceCategory[];
  initialProfile: ProviderOwnProfile | null;
  onCategoryChange?: (categoryId: string) => void;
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

const AVAILABILITY_OPTIONS: Array<{
  value: AvailabilityStatus;
  label: string;
  subtitle: string;
  dotClass: string;
}> = [
  {
    value: 'AVAILABLE',
    label: 'Available',
    subtitle: 'Accepting requests',
    dotClass: 'bg-[#22C55E]',
  },
  {
    value: 'BUSY',
    label: 'Busy',
    subtitle: 'Limited openings',
    dotClass: 'bg-[#F59E0B]',
  },
  {
    value: 'UNAVAILABLE',
    label: 'Unavailable',
    subtitle: 'Paused bookings',
    dotClass: 'bg-[#EF4444]',
  },
];

export function ProviderProfileForm({
  categories,
  initialProfile,
  onCategoryChange,
  onSave,
}: ProviderProfileFormProps) {
  const prefersReducedMotion = useReducedMotion();
  const availabilityGroupId = useId();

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
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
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

      {/* 01 Category & Bio */}
      <section aria-labelledby="section-01-heading" className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-4">
            <span className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#9A9A9A]">
              01
            </span>
            <h2
              id="section-01-heading"
              className="font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#FFFFFF]"
            >
              Category &amp; Bio
            </h2>
            <p className="text-xs leading-relaxed text-[#9A9A9A]">
              Select your primary trade and summarize your craftsmanship for local homeowners.
            </p>
          </div>

          <div className="space-y-4 md:col-span-8">
            <Select
              label="Primary Service Category"
              name="categoryId"
              tone="tonal"
              placeholder="Select a category"
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                onCategoryChange?.(e.target.value);
              }}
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
              tone="tonal"
              rows={4}
              placeholder="Describe your experience, tools, and types of jobs you handle."
              value={bioDescription}
              onChange={(e) => setBioDescription(e.target.value)}
              error={fieldErrors.bioDescription}
              required
              disabled={isSubmitting}
            />
          </div>
        </div>
      </section>

      <div aria-hidden="true" className="h-px w-full bg-[#434343]/60" />

      {/* 02 Services & Coverage Area */}
      <section aria-labelledby="section-02-heading" className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-4">
            <span className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#9A9A9A]">
              02
            </span>
            <h2
              id="section-02-heading"
              className="font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#FFFFFF]"
            >
              Services &amp; Coverage Area
            </h2>
            <p className="text-xs leading-relaxed text-[#9A9A9A]">
              List the specific jobs you handle and the neighborhoods you cover.
            </p>
          </div>

          <div className="space-y-4 md:col-span-8">
            <Textarea
              label="Services Offered"
              name="servicesOffered"
              tone="tonal"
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
              tone="tonal"
              placeholder="e.g., DHA Phase 5, Gulberg"
              value={serviceArea}
              onChange={(e) => setServiceArea(e.target.value)}
              error={fieldErrors.serviceArea}
              required
              disabled={isSubmitting}
            />
          </div>
        </div>
      </section>

      <div aria-hidden="true" className="h-px w-full bg-[#434343]/60" />

      {/* 03 Contact & Availability */}
      <section aria-labelledby="section-03-heading" className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-4">
            <span className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#9A9A9A]">
              03
            </span>
            <h2
              id="section-03-heading"
              className="font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#FFFFFF]"
            >
              Contact &amp; Availability
            </h2>
            <p className="text-xs leading-relaxed text-[#9A9A9A]">
              Set your public business contact and live booking status.
            </p>
          </div>

          <div className="space-y-5 md:col-span-8">
            <Input
              label="Business Contact Phone"
              name="contactPhone"
              type="tel"
              tone="tonal"
              placeholder="e.g., 0300-1234567"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              error={fieldErrors.contactPhone}
              required
              disabled={isSubmitting}
            />

            {/* Animated Monochrome Availability Status Selector */}
            <div className="space-y-2">
              <span
                id={availabilityGroupId}
                className="block font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#D8D8D8]"
              >
                Availability Status
              </span>

              <div
                role="radiogroup"
                aria-labelledby={availabilityGroupId}
                className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
              >
                {AVAILABILITY_OPTIONS.map((option) => {
                  const selected = availabilityStatus === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`relative flex min-h-[56px] cursor-pointer items-center gap-3 overflow-hidden rounded-[7px] border px-3.5 py-2.5 transition-colors duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] ${
                        selected
                          ? 'border-[#E8EE26] text-[#F4EFE6]'
                          : 'border-white/10 bg-[#121413] text-[#D6D2CA] hover:border-[#E8EE26]/45 hover:text-[#F4EFE6]'
                      } ${isSubmitting ? 'cursor-not-allowed opacity-60' : ''}`}
                    >
                      <input
                        type="radio"
                        name="availabilityStatus"
                        value={option.value}
                        checked={selected}
                        disabled={isSubmitting}
                        onChange={() => setAvailabilityStatus(option.value)}
                        className="sr-only"
                      />

                      {selected && (
                        <motion.span
                          layoutId="provider-availability-pill"
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.3,
                            ease: TRIONN_EASE,
                          }}
                          className="absolute inset-0 bg-[#222B2E]/70"
                        />
                      )}

                      <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${option.dotClass}`}
                        />
                        <span className="min-w-0">
                          <span className="block font-mono text-[11px] font-medium uppercase tracking-[-0.04em] text-[#FFFFFF]">
                            {option.label}
                          </span>
                          <span className="block text-[11px] text-[#9A9A9A]">
                            {option.subtitle}
                          </span>
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <Input
              label="Availability Note (Optional)"
              name="availabilityNote"
              tone="tonal"
              placeholder="e.g., Mon–Sat, 9:00 AM – 6:00 PM"
              value={availabilityNote}
              onChange={(e) => setAvailabilityNote(e.target.value)}
              error={fieldErrors.availabilityNote}
              disabled={isSubmitting}
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end border-t border-white/10 pt-6">
        <Button type="submit" variant="volt" isLoading={isSubmitting}>
          Save Profile
        </Button>
      </div>
    </form>
  );
}
