import {
  ArrowLeft,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageContainer } from '../../../components/layout';
import {
  Alert,
  Avatar,
  Card,
  CategoryIcon,
  Skeleton,
  StarRating,
  StatusBadge,
} from '../../../components/ui';
import { fetchProviderById } from '../../../services/providers.api';
import type { AvailabilityStatus, PublicProvider } from '../../../types/provider.types';

export interface ProviderDetailPageProps {
  renderRequestSection?: (provider: PublicProvider) => ReactNode;
  renderReviewsSection?: (provider: PublicProvider) => ReactNode;
}

const BOOKING_STATUS_SUMMARY: Record<
  AvailabilityStatus,
  { text: string; dotClass: string }
> = {
  AVAILABLE: {
    text: 'Accepting new service requests',
    dotClass: 'bg-[#1B4D36]',
  },
  BUSY: {
    text: 'Limited slots — confirm preferred time',
    dotClass: 'bg-[#92400E]',
  },
  UNAVAILABLE: {
    text: 'Currently unavailable for urgent visits',
    dotClass: 'bg-[#64748B]',
  },
};

function parseServicesOffered(raw: string): string[] {
  return raw
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function ProviderDetailPage({
  renderRequestSection,
  renderReviewsSection,
}: ProviderDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const [provider, setProvider] = useState<PublicProvider | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setErrorMessage('Provider identifier is missing.');
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    setErrorMessage(null);

    fetchProviderById(id)
      .then((res) => {
        if (active) {
          setProvider(res.data.provider);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Unable to load provider profile.'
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
  }, [id]);

  const serviceTags = provider ? parseServicesOffered(provider.servicesOffered) : [];

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          to="/providers"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1B365D] underline-offset-2 transition-colors hover:text-[#132847] hover:underline sm:min-h-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Providers
        </Link>

        {isLoading && (
          <div role="status" aria-live="polite" className="space-y-6">
            <span className="sr-only">Loading provider profile...</span>
            <Card className="p-6 sm:p-8">
              <div className="flex items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
              <Skeleton className="mt-6 h-12 w-full rounded-xl" />
            </Card>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Card className="h-56 p-6 lg:col-span-8">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="mt-4 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-5/6" />
              </Card>
              <Card className="h-56 p-6 lg:col-span-4">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="mt-4 h-11 w-full rounded-lg" />
              </Card>
            </div>
          </div>
        )}

        {!isLoading && errorMessage && (
          <Alert variant="error" title="Provider Unavailable">
            {errorMessage}
          </Alert>
        )}

        {!isLoading && provider && (
          <>
            {/* Profile Hero Summary Card */}
            <Card className="space-y-5 p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-4">
                  <Avatar name={provider.name} size="lg" />
                  <div className="min-w-0 space-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EBF0F6] px-2.5 py-0.5 text-xs font-semibold text-[#0F1E33]">
                      <CategoryIcon
                        category={provider.category.slug || provider.category.name}
                        withContainer={false}
                        size="sm"
                        className="text-[#1B365D]"
                      />
                      <span>{provider.category.name}</span>
                    </span>
                    <h1 className="font-serif-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                      {provider.name}
                    </h1>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <StarRating
                        rating={provider.averageRating}
                        reviewCount={provider.reviewCount}
                        className="tabular-nums"
                      />
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1B365D]" aria-hidden="true" />
                        <span>{provider.serviceArea}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <StatusBadge status={provider.availabilityStatus} />
              </div>

              {provider.availabilityNote && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#D5DFEC] bg-[#EBF0F6] px-4 py-3 text-sm text-[#0F1E33]">
                  <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#1B365D]" aria-hidden="true" />
                  <span>
                    <strong>Schedule Note:</strong> {provider.availabilityNote}
                  </span>
                </div>
              )}
            </Card>

            {/* Sticky 2-Column Layout (no overflow-hidden ancestors) */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Right Sticky Booking & Contact Card (renders first on 375px mobile right below hero) */}
              <aside
                aria-label="Booking and Contact"
                className="order-1 lg:order-2 lg:sticky lg:top-24 lg:col-span-4"
              >
                <Card className="space-y-4 p-5 sm:p-6">
                  <div className="space-y-1 border-b border-[#E5E3DC] pb-4">
                    <h2 className="font-serif-display text-base font-bold text-[#0F172A]">
                      Book &amp; Contact
                    </h2>
                    <p className="flex items-center gap-2 text-xs font-medium text-[#475569]">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-full ${BOOKING_STATUS_SUMMARY[provider.availabilityStatus].dotClass}`}
                      />
                      <span>{BOOKING_STATUS_SUMMARY[provider.availabilityStatus].text}</span>
                    </p>
                  </div>

                  <a
                    href={`tel:${provider.contactPhone}`}
                    className="flex min-h-[44px] items-center gap-3 rounded-xl border border-[#D5DFEC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#1B365D]/40 hover:bg-[#EBF0F6]"
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EBF0F6] text-[#1B365D]">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 truncate tabular-nums">{provider.contactPhone}</span>
                  </a>

                  {renderRequestSection?.(provider)}

                  <ul className="space-y-2 border-t border-[#E5E3DC] pt-3.5 text-xs text-[#475569]">
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#1B365D]" aria-hidden="true" />
                      <span>Direct booking with verified local specialist</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#1B365D]" aria-hidden="true" />
                      <span>Cancel anytime while status is Pending</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1B365D]" aria-hidden="true" />
                      <span>Verified reviews submitted after completion</span>
                    </li>
                  </ul>
                </Card>
              </aside>

              {/* Left Column: About & Services + Customer Reviews */}
              <div className="order-2 space-y-6 lg:order-1 lg:col-span-8">
                <Card className="space-y-5 p-6">
                  <div className="space-y-2">
                    <h2 className="font-serif-display text-lg font-bold text-[#0F172A]">About</h2>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-[#475569]">
                      {provider.bioDescription}
                    </p>
                  </div>

                  <div className="space-y-3 border-t border-[#E5E3DC] pt-5">
                    <h2 className="flex items-center gap-2 font-serif-display text-lg font-bold text-[#0F172A]">
                      <Wrench className="h-4 w-4 text-[#1B365D]" aria-hidden="true" />
                      Services Offered
                    </h2>

                    {serviceTags.length > 1 ? (
                      <ul className="flex flex-wrap gap-2">
                        {serviceTags.map((service) => (
                          <li
                            key={service}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5DFEC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#0F172A]"
                          >
                            <Check className="h-3.5 w-3.5 shrink-0 text-[#1B365D]" aria-hidden="true" />
                            <span>{service}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm leading-relaxed text-[#475569]">
                        {provider.servicesOffered}
                      </p>
                    )}
                  </div>
                </Card>

                {renderReviewsSection?.(provider)}
              </div>
            </div>
          </>
        )}
      </div>
    </PageContainer>
  );
}
