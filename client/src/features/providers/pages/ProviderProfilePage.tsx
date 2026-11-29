import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../../../components/layout';
import { Alert, Card, Spinner } from '../../../components/ui';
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
  const { token } = useAuth();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [profile, setProfile] = useState<ProviderOwnProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      return;
    }

    let active = true;
    setIsLoading(true);
    setLoadError(null);

    Promise.all([fetchCategories(), fetchMyProviderProfile(token)])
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
  }, [token]);

  const handleSave = async (payload: UpsertProviderProfileRequest) => {
    if (!token) {
      throw new Error('Authentication session expired.');
    }
    const res = await saveMyProviderProfile(token, payload);
    setProfile(res.data.provider);
  };

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#D1FAE5]/75 px-3 py-1 text-xs font-semibold text-[#064E3B]">
              Provider Settings
            </span>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A]">
              Manage Provider Profile
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Keep your category, services, service area, and availability accurate for customers.
            </p>
          </div>
          {profile && profile.isComplete && profile.activeStatus && (
            <Link
              to={`/providers/${encodeURIComponent(profile.id)}`}
              className="inline-flex items-center rounded-lg border border-emerald-200 bg-[#D1FAE5]/50 px-3.5 py-2 text-sm font-semibold text-[#064E3B] transition-colors hover:bg-[#D1FAE5]"
            >
              View Public Listing
            </Link>
          )}
        </div>

        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-600">
            <Spinner size="md" label="Loading provider profile" />
            <span>Loading your profile...</span>
          </div>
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
              <Alert variant="info" title="Listing Hidden">
                Your profile is currently hidden from public search. Check &ldquo;List my profile
                publicly&rdquo; below to make it visible again.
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
