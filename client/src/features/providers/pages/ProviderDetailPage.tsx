import { ArrowLeft, CalendarClock, MapPin, Phone, Wrench } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageContainer } from '../../../components/layout';
import { Alert, Card, Spinner, StarRating } from '../../../components/ui';
import { fetchProviderById } from '../../../services/providers.api';
import type { PublicProvider } from '../../../types/provider.types';
import { AvailabilityBadge } from '../components/AvailabilityBadge';

export interface ProviderDetailPageProps {
  renderRequestSection?: (provider: PublicProvider) => ReactNode;
  renderReviewsSection?: (provider: PublicProvider) => ReactNode;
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

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          to="/providers"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857] underline-offset-2 transition-colors hover:text-[#064E3B] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Provider Directory
        </Link>

        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-600">
            <Spinner size="md" label="Loading provider profile" />
            <span>Loading provider details...</span>
          </div>
        )}

        {!isLoading && errorMessage && (
          <Alert variant="error" title="Provider Unavailable">
            {errorMessage}
          </Alert>
        )}

        {!isLoading && provider && (
          <>
            <Card className="space-y-6 p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <span className="inline-block rounded-md bg-[#D1FAE5]/85 px-2.5 py-0.5 text-xs font-semibold text-[#064E3B]">
                    {provider.category.name}
                  </span>
                  <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                    {provider.name}
                  </h1>
                  <div className="mt-2.5">
                    <StarRating
                      rating={provider.averageRating}
                      reviewCount={provider.reviewCount}
                    />
                  </div>
                </div>
                <AvailabilityBadge status={provider.availabilityStatus} />
              </div>

              <div className="grid grid-cols-1 gap-3.5 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 text-sm text-slate-700 sm:grid-cols-2">
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#047857]" aria-hidden="true" />
                  <span>
                    <strong className="text-[#0F172A]">Service Area:</strong> {provider.serviceArea}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#047857]" aria-hidden="true" />
                  <span>
                    <strong className="text-[#0F172A]">Business Contact:</strong>{' '}
                    {provider.contactPhone}
                  </span>
                </div>
                {provider.availabilityNote && (
                  <div className="flex items-center gap-2.5 sm:col-span-2">
                    <CalendarClock
                      className="h-4 w-4 shrink-0 text-[#047857]"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-[#0F172A]">Schedule Note:</strong>{' '}
                      {provider.availabilityNote}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <h2 className="flex items-center gap-2 text-base font-bold text-[#0F172A]">
                  <Wrench className="h-4 w-4 text-[#047857]" aria-hidden="true" />
                  Services Offered
                </h2>
                <p className="text-sm leading-relaxed text-slate-700">
                  {provider.servicesOffered}
                </p>
              </div>

              <div className="space-y-1.5 border-t border-slate-100 pt-5">
                <h2 className="text-base font-bold text-[#0F172A]">About</h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {provider.bioDescription}
                </p>
              </div>
            </Card>

            {renderRequestSection?.(provider)}

            {renderReviewsSection?.(provider)}
          </>
        )}
      </div>
    </PageContainer>
  );
}
