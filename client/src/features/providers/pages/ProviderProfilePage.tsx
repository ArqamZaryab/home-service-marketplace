import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../../../components/layout';
import { Alert, Card, Skeleton, useToast } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { EditorialPage, MaskText } from '../../../lib/motion';
import { fetchCategories } from '../../../services/categories.api';
import {
  fetchMyProviderProfile,
  saveMyProviderProfile,
} from '../../../services/providers.api';
import type { ServiceCategory } from '../../../types/category.types';
import type {
  ProviderOwnProfile,
  UpsertProviderProfileRequest,
} from '../../../types/provider.types';
import { ProviderProfileForm } from '../components/ProviderProfileForm';

export function ProviderProfilePage() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [profile, setProfile] = useState<ProviderOwnProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let active = true;
    setIsLoading(true);
    setLoadError(null);

    Promise.all([fetchCategories(), fetchMyProviderProfile()])
      .then(([catRes, profRes]) => {
        if (active) {
          setCategories(catRes.data.categories);
          setProfile(profRes.data.provider);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Unable to load your provider profile.'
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
  }, [isAuthenticated]);

  const handleSave = async (payload: UpsertProviderProfileRequest) => {
    if (!isAuthenticated) {
      throw new Error('Authentication session expired.');
    }
    const res = await saveMyProviderProfile(payload);
    setProfile(res.data.provider);
    showToast({
      type: 'success',
      message: 'Provider listing changes published.',
    });
  };

  return (
    <PageContainer className="py-8 sm:py-10">
      <EditorialPage className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#434343]/50 pb-5">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#434343]/70 bg-[#141414] px-3 py-1 font-mono text-[11px] uppercase tracking-[-0.04em] text-[#D8D8D8]">
              Provider Settings
            </span>
            <MaskText
              as="h1"
              lines={['Manage Provider Profile']}
              className="mt-2 font-editorial-display text-3xl font-medium tracking-[-0.05em] text-[#FFFFFF] sm:text-4xl"
            />
            <p className="mt-1.5 text-sm text-[#D8D8D8]">
              Keep your category, services, service area, and availability accurate for homeowners.
            </p>
          </div>
          {profile && profile.isComplete && profile.activeStatus && (
            <Link
              to={`/providers/${encodeURIComponent(profile.id)}`}
              className="inline-flex min-h-[44px] items-center rounded-full border border-white/20 bg-[#141414] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:border-white/40 hover:bg-[#1A1A1A]"
            >
              View Public Listing
            </Link>
          )}
        </div>

        {isLoading && (
          <Card role="status" aria-live="polite" className="space-y-4 p-6 sm:p-8">
            <span className="sr-only">Loading your profile...</span>
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-11 w-full" />
          </Card>
        )}

        {!isLoading && loadError && (
          <Alert variant="error" title="Error Loading Profile">
            {loadError}
          </Alert>
        )}

        {!isLoading && !loadError && (
          <div className="space-y-8">
            {(!profile || !profile.isComplete) && (
              <div
                role="alert"
                className="flex items-start gap-3.5 rounded-[7px] border border-[#434343]/80 bg-[#141414]/85 px-4 py-3.5 backdrop-blur-md"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B] ring-4 ring-[#F59E0B]/20"
                />
                <div className="min-w-0 space-y-1">
                  <p className="font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#FFFFFF]">
                    Complete Your Profile
                  </p>
                  <p className="text-sm leading-relaxed text-[#D8D8D8]">
                    Your provider profile is not yet complete. Fill in all required fields below so
                    customers can discover you in search results.
                  </p>
                </div>
              </div>
            )}

            {profile && profile.isComplete && !profile.activeStatus && (
              <div
                role="alert"
                className="flex items-start gap-3.5 rounded-[7px] border border-[#EF4444]/45 bg-[#141414]/85 px-4 py-3.5 backdrop-blur-md"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EF4444] ring-4 ring-[#EF4444]/20"
                />
                <div className="min-w-0 space-y-1">
                  <p className="font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#FFFFFF]">
                    Listing Deactivated
                  </p>
                  <p className="text-sm leading-relaxed text-[#D8D8D8]">
                    Your provider listing is currently deactivated and hidden from public search.
                    Please contact an administrator to restore visibility.
                  </p>
                </div>
              </div>
            )}

            <ProviderProfileForm
              categories={categories}
              initialProfile={profile}
              onSave={handleSave}
            />
          </div>
        )}
      </EditorialPage>
    </PageContainer>
  );
}
