import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../../../components/layout';
import { Alert, Card, Skeleton, useToast } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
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
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#EBF0F6] px-3 py-1 text-xs font-semibold text-[#0F1E33]">
              Provider Settings
            </span>
            <h1 className="mt-1.5 font-serif-display text-2xl font-bold tracking-tight text-[#0F172A]">
              Manage Provider Profile
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Keep your category, services, service area, and availability accurate for homeowners.
            </p>
          </div>
          {profile && profile.isComplete && profile.activeStatus && (
            <Link
              to={`/providers/${encodeURIComponent(profile.id)}`}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[#D5DFEC] bg-[#EBF0F6]/80 px-3.5 py-2 text-sm font-semibold text-[#0F1E33] transition-colors hover:border-[#1B365D]/40 hover:bg-[#EBF0F6]"
            >
              View Public Listing
            </Link>
          )}
        </div>

        {isLoading && (
          <Card role="status" aria-live="polite" className="space-y-4 p-6 sm:p-8">
            <span className="sr-only">Loading your profile...</span>
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-11 w-full rounded-lg" />
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-11 w-full rounded-lg" />
          </Card>
        )}

        {!isLoading && loadError && (
          <Alert variant="error" title="Error Loading Profile">
            {loadError}
          </Alert>
        )}

        {!isLoading && !loadError && (
          <>
            {(!profile || !profile.isComplete) && (
              <Alert variant="warning" title="Complete Your Profile">
                Your provider profile is not yet complete. Fill in all required fields below so
                customers can discover you in search results.
              </Alert>
            )}

            {profile && profile.isComplete && !profile.activeStatus && (
              <Alert variant="warning" title="Listing Deactivated">
                Your provider listing is currently deactivated and hidden from public search.
                Please contact an administrator to restore visibility.
              </Alert>
            )}

            <Card className="p-6 sm:p-8">
              <ProviderProfileForm
                categories={categories}
                initialProfile={profile}
                onSave={handleSave}
              />
            </Card>
          </>
        )}
      </div>
    </PageContainer>
  );
}
