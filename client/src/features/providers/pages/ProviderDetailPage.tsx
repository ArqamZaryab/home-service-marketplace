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
import { EditorialPage } from '../../../lib/motion';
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
    dotClass: 'bg-[#22C55E]',
  },
  BUSY: {
    text: 'Limited slots — confirm preferred time',
    dotClass: 'bg-[#F59E0B]',
  },
  UNAVAILABLE: {
    text: 'Currently unavailable for urgent visits',
    dotClass: 'bg-[#EF4444]',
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
      <EditorialPage className="mx-auto max-w-6xl space-y-6">
        <Link
          to="/providers"
          className="inline-flex min-h-[44px] items-center gap-2 font-mono text-xs uppercase tracking-[-0.04em] text-[#D8D8D8] underline-offset-4 transition-colors hover:text-[#FFFFFF] hover:underline sm:min-h-0"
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
              <Skeleton className="mt-6 h-12 w-full rounded-[7px]" />
            </Card>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Card className="h-56 p-6 lg:col-span-8">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="mt-4 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-5/6" />
              </Card>
              <Card className="h-56 p-6 lg:col-span-4">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="mt-4 h-11 w-full rounded-full" />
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
            {/* Profile Hero Summary */}
            <Card className="space-y-5 p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-4">
                  <Avatar name={provider.name} size="lg" />
                  <div className="min-w-0 space-y-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[-0.04em] text-[#9A9A9A]">
                      <CategoryIcon
                        category={provider.category.slug || provider.category.name}
                        withContainer={false}
                        size="sm"
                        className="text-[#FFFFFF]"
                      />
                      <span>{provider.category.name}</span>
                    </span>
                    <h1 className="font-editorial-display text-3xl font-medium tracking-[-0.05em] text-[#FFFFFF] sm:text-4xl">
                      {provider.name}
                    </h1>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <StarRating
                        rating={provider.averageRating}
                        reviewCount={provider.reviewCount}
                        className="tabular-nums"
                      />
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[-0.04em] text-[#D8D8D8]">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9A9A9A]" aria-hidden="true" />
                        <span>{provider.serviceArea}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <StatusBadge status={provider.availabilityStatus} />
              </div>

              {provider.availabilityNote && (
                <div className="flex items-start gap-2.5 rounded-[7px] border border-[#434343]/70 bg-[#0C0C0C] px-4 py-3 text-sm text-[#D8D8D8]">
                  <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#FFFFFF]" aria-hidden="true" />
                  <span>
                    <strong className="text-[#FFFFFF]">Schedule Note:</strong> {provider.availabilityNote}
                  </span>
                </div>
              )}
            </Card>

            {/* Sticky 2-Column Layout (no overflow-hidden ancestors) */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Right Sticky Booking & Contact Panel */}
              <aside
                aria-label="Booking and Contact"
                className="order-1 lg:sticky lg:top-24 lg:order-2 lg:col-span-4"
              >
                <Card className="space-y-4 p-5 sm:p-6">
                  <div className="space-y-1.5 border-b border-[#434343]/50 pb-4">
                    <h2 className="font-display text-lg font-medium tracking-[-0.03em] text-[#FFFFFF]">
                      Book &amp; Contact
                    </h2>
                    <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[-0.04em] text-[#D8D8D8]">
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${BOOKING_STATUS_SUMMARY[provider.availabilityStatus].dotClass}`}
                      />
                      <span>{BOOKING_STATUS_SUMMARY[provider.availabilityStatus].text}</span>
                    </p>
                  </div>

                  <a
                    href={`tel:${provider.contactPhone}`}
                    className="flex min-h-[44px] items-center gap-3 rounded-[7px] border border-[#434343]/70 bg-[#0C0C0C] px-3.5 py-2.5 font-mono text-sm font-medium text-[#FFFFFF] transition-colors duration-300 hover:border-white/35 hover:bg-[#1A1A1A]"
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border border-white/10 bg-[#141414] text-[#FFFFFF]">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 truncate tabular-nums">{provider.contactPhone}</span>
                  </a>

                  {renderRequestSection?.(provider)}

                  <ul className="space-y-2 border-t border-[#434343]/50 pt-3.5 text-xs text-[#9A9A9A]">
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D8D8D8]" aria-hidden="true" />
                      <span>Direct booking with verified local specialist</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#D8D8D8]" aria-hidden="true" />
                      <span>Cancel anytime while status is Pending</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#D8D8D8]" aria-hidden="true" />
                      <span>Verified reviews submitted after completion</span>
                    </li>
                  </ul>
                </Card>
              </aside>

              {/* Left Column: About & Services + Customer Reviews */}
              <div className="order-2 space-y-6 lg:order-1 lg:col-span-8">
                <Card className="space-y-5 p-6">
                  <div className="space-y-2">
                    <h2 className="font-display text-xl font-medium tracking-[-0.04em] text-[#FFFFFF]">
                      About
                    </h2>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-[#D8D8D8]">
                      {provider.bioDescription}
                    </p>
                  </div>

                  <div className="space-y-3 border-t border-[#434343]/50 pt-5">
                    <h2 className="flex items-center gap-2 font-display text-xl font-medium tracking-[-0.04em] text-[#FFFFFF]">
                      <Wrench className="h-4 w-4 text-[#D8D8D8]" aria-hidden="true" />
                      Services Offered
                    </h2>

                    {serviceTags.length > 1 ? (
                      <ul className="flex flex-wrap gap-2">
                        {serviceTags.map((service) => (
                          <li
                            key={service}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#434343]/80 bg-[#0C0C0C] px-3 py-1 font-mono text-xs text-[#D8D8D8]"
                          >
                            <Check className="h-3 w-3 shrink-0 text-[#FFFFFF]" aria-hidden="true" />
                            <span>{service}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm leading-relaxed text-[#D8D8D8]">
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
      </EditorialPage>
    </PageContainer>
  );
}
