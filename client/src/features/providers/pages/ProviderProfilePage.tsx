import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../../../components/layout';
import {
  ActiveUserIdentityCard,
  Alert,
  Card,
  Skeleton,
  useToast,
} from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { setActiveProviderTrade } from '../../../lib/activeUserTrade';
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
import { TradePortfolioGallery } from '../components/TradePortfolioGallery';

export function ProviderProfilePage() {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [profile, setProfile] = useState<ProviderOwnProfile | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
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
          const loadedProfile = profRes.data.provider;
          setCategories(catRes.data.categories);
          setProfile(loadedProfile);
          setSelectedCategoryId(loadedProfile?.category?.id ?? '');
          if (loadedProfile?.category?.name) {
            setActiveProviderTrade(user?.id, loadedProfile.category.name);
          }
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
  }, [isAuthenticated, user?.id]);

  const handleSave = async (payload: UpsertProviderProfileRequest) => {
    if (!isAuthenticated) {
      throw new Error('Authentication session expired.');
    }
    const res = await saveMyProviderProfile(payload);
    setProfile(res.data.provider);
    setSelectedCategoryId(res.data.provider.category.id);
    setActiveProviderTrade(user?.id, res.data.provider.category.name);
    showToast({
      type: 'success',
      message: 'Provider listing changes published.',
    });
  };

  const activeCategory = useMemo(() => {
    if (selectedCategoryId) {
      const matched = categories.find((cat) => cat.id === selectedCategoryId);
      if (matched) {
        return matched;
      }
    }
    return profile?.category ?? null;
  }, [categories, profile?.category, selectedCategoryId]);

  const portfolioKey = profile?.id ?? user?.id ?? 'provider-draft';

  return (
    <PageContainer className="py-8 sm:py-10">
      <EditorialPage className="mx-auto max-w-6xl space-y-6">
        {user && (
          <ActiveUserIdentityCard
            user={user}
            tradeCategory={activeCategory?.name ?? null}
            subtitle="Editing your verified specialist listing & trade portfolio"
            action={
              profile && profile.isComplete && profile.activeStatus ? (
                <Link
                  to={`/providers/${encodeURIComponent(profile.id)}`}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[#E8EE26]/50 bg-[#121413] px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[#E8EE26] transition-colors hover:bg-[#E8EE26] hover:text-[#121413]"
                >
                  View Public Listing
                </Link>
              ) : null
            }
          />
        )}

        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-5">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E8EE26]/35 bg-[#181B1A] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.04em] text-[#E8EE26]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]" aria-hidden="true" />
              Provider Settings
            </span>
            <MaskText
              as="h1"
              lines={['Manage Provider Profile']}
              className="mt-2 font-editorial-display text-3xl font-medium tracking-[-0.05em] text-[#F4EFE6] sm:text-4xl"
            />
            <p className="mt-1.5 text-sm text-[#D6D2CA]">
              Keep your trade category, services, coverage area, availability, and craft portfolio accurate for homeowners.
            </p>
          </div>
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
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left Column: 3-Section Profile Form */}
            <div className="space-y-6 lg:col-span-7">
              {(!profile || !profile.isComplete) && (
                <div
                  role="alert"
                  className="flex items-start gap-3.5 rounded-[10px] border border-[#E8EE26]/40 bg-[#181B1A]/90 px-4 py-3.5 backdrop-blur-md"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B] ring-4 ring-[#F59E0B]/20"
                  />
                  <div className="min-w-0 space-y-1">
                    <p className="font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#F4EFE6]">
                      Complete Your Profile
                    </p>
                    <p className="text-sm leading-relaxed text-[#D6D2CA]">
                      Your provider profile is not yet complete. Fill in all required fields below so
                      customers can discover you in search results.
                    </p>
                  </div>
                </div>
              )}

              {profile && profile.isComplete && !profile.activeStatus && (
                <div
                  role="alert"
                  className="flex items-start gap-3.5 rounded-[10px] border border-[#EF4444]/45 bg-[#181B1A]/90 px-4 py-3.5 backdrop-blur-md"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EF4444] ring-4 ring-[#EF4444]/20"
                  />
                  <div className="min-w-0 space-y-1">
                    <p className="font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#F4EFE6]">
                      Listing Deactivated
                    </p>
                    <p className="text-sm leading-relaxed text-[#D6D2CA]">
                      Your provider listing is currently deactivated and hidden from public search.
                      Please contact an administrator to restore visibility.
                    </p>
                  </div>
                </div>
              )}

              <Card className="border-[#E8EE26]/30 p-5 sm:p-6">
                <ProviderProfileForm
                  categories={categories}
                  initialProfile={profile}
                  onCategoryChange={setSelectedCategoryId}
                  onSave={handleSave}
                />
              </Card>
            </div>

            {/* Right Column: Editable Trade Portfolio Sidebar */}
            <aside
              aria-label="Provider Craft Portfolio"
              className="lg:sticky lg:top-24 lg:col-span-5"
            >
              <TradePortfolioGallery
                providerKey={portfolioKey}
                category={activeCategory}
                isOwnProfile
              />
            </aside>
          </div>
        )}
      </EditorialPage>
    </PageContainer>
  );
}
