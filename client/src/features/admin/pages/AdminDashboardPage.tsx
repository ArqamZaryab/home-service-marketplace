import { Shield } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { PageContainer } from '../../../components/layout';
import {
  ActiveUserIdentityCard,
  Alert,
  Card,
  Skeleton,
  useToast,
} from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { AnimatedNumber, EditorialPage, MaskText } from '../../../lib/motion';
import {
  createAdminCategory,
  fetchAdminCategories,
  fetchAdminProviders,
  updateAdminCategory,
  updateAdminProviderStatus,
  type AdminCategory,
  type AdminProviderListing,
  type AdminProviderStatusFilter,
  type CreateAdminCategoryPayload,
} from '../../../services/admin.api';
import type { PaginationMeta } from '../../../types/pagination.types';
import { CategoryManager } from '../components/CategoryManager';
import { ListingModerationTable } from '../components/ListingModerationTable';

const EMPTY_ADMIN_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

export function AdminDashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [categoriesPage, setCategoriesPage] = useState(1);
  const [categoriesPagination, setCategoriesPagination] =
    useState<PaginationMeta>(EMPTY_ADMIN_PAGINATION);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  const [providers, setProviders] = useState<AdminProviderListing[]>([]);
  const [providersPage, setProvidersPage] = useState(1);
  const [providersPagination, setProvidersPagination] =
    useState<PaginationMeta>(EMPTY_ADMIN_PAGINATION);
  const [providerSearch, setProviderSearch] = useState('');
  const [providerStatusFilter, setProviderStatusFilter] =
    useState<AdminProviderStatusFilter>('ALL');
  const [isLoadingProviders, setIsLoadingProviders] = useState(true);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }

    setIsLoadingCategories(true);
    try {
      const res = await fetchAdminCategories(
        categoriesPage > 1 ? { page: categoriesPage } : {}
      );
      const items = Array.isArray(res?.data?.items) ? res.data.items : [];
      const meta = res?.data?.pagination ?? {
        page: categoriesPage,
        limit: 20,
        total: items.length,
        totalPages: items.length > 0 ? 1 : 0,
        hasNextPage: false,
        hasPrevPage: categoriesPage > 1,
      };

      if (items.length === 0 && categoriesPage > 1) {
        setCategoriesPage((prev) => Math.max(1, prev - 1));
        return;
      }

      setCategories(items);
      setCategoriesPagination(meta);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to load admin categories.'
      );
    } finally {
      setIsLoadingCategories(false);
    }
  }, [isAuthenticated, categoriesPage]);

  const loadProviders = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }

    setIsLoadingProviders(true);
    try {
      const res = await fetchAdminProviders({
        ...(providersPage > 1 ? { page: providersPage } : {}),
        ...(providerSearch.trim() ? { q: providerSearch.trim() } : {}),
        ...(providerStatusFilter !== 'ALL' ? { status: providerStatusFilter } : {}),
      });
      const items = Array.isArray(res?.data?.items) ? res.data.items : [];
      const meta = res?.data?.pagination ?? {
        page: providersPage,
        limit: 20,
        total: items.length,
        totalPages: items.length > 0 ? 1 : 0,
        hasNextPage: false,
        hasPrevPage: providersPage > 1,
      };

      if (items.length === 0 && providersPage > 1) {
        setProvidersPage((prev) => Math.max(1, prev - 1));
        return;
      }

      setProviders(items);
      setProvidersPagination(meta);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to load provider listings.'
      );
    } finally {
      setIsLoadingProviders(false);
    }
  }, [isAuthenticated, providersPage, providerSearch, providerStatusFilter]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    void loadProviders();
  }, [loadProviders]);

  const handleCreateCategory = async (payload: CreateAdminCategoryPayload) => {
    if (!isAuthenticated) {
      return;
    }
    setErrorMessage(null);
    const response = await createAdminCategory(payload);
    showToast({
      type: 'success',
      message: `Category "${response.data.category.name}" created.`,
    });
    await loadCategories();
  };

  const handleToggleCategoryStatus = async (category: AdminCategory) => {
    if (!isAuthenticated) {
      return;
    }
    setErrorMessage(null);
    try {
      const response = await updateAdminCategory(category.id, {
        activeStatus: !category.activeStatus,
      });
      setCategories((prev) =>
        prev.map((item) => (item.id === category.id ? response.data.category : item))
      );
      showToast({
        type: 'success',
        message: `Category "${response.data.category.name}" ${
          response.data.category.activeStatus ? 'reactivated' : 'deactivated'
        }.`,
      });
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to update service category.'
      );
    }
  };

  const handleToggleProviderStatus = async (provider: AdminProviderListing) => {
    if (!isAuthenticated) {
      return;
    }
    setErrorMessage(null);
    try {
      const response = await updateAdminProviderStatus(
        provider.id,
        !provider.activeStatus
      );
      setProviders((prev) =>
        prev.map((item) => (item.id === provider.id ? response.data.provider : item))
      );
      showToast({
        type: 'success',
        message: `Provider listing for "${response.data.provider.name}" ${
          response.data.provider.activeStatus ? 'reactivated' : 'deactivated'
        }.`,
      });
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to update provider listing status.'
      );
    }
  };

  const handleProviderSearchChange = (nextSearch: string) => {
    setProviderSearch(nextSearch);
    setProvidersPage(1);
  };

  const handleProviderStatusFilterChange = (nextStatus: AdminProviderStatusFilter) => {
    setProviderStatusFilter(nextStatus);
    setProvidersPage(1);
  };

  const activeCategoryCount = categories.filter((c) => c.activeStatus).length;
  const activeProviderCount = providers.filter((p) => p.activeStatus).length;
  const isInitialLoading =
    (isLoadingCategories && categories.length === 0) ||
    (isLoadingProviders && providers.length === 0 && !providerSearch && providerStatusFilter === 'ALL');

  return (
    <PageContainer className="py-8 sm:py-10">
      <EditorialPage className="mx-auto max-w-6xl space-y-8">
        <section className="space-y-6">
          {user && (
            <ActiveUserIdentityCard
              user={user}
              subtitle="Platform moderation console · non-destructive soft-deactivation"
            />
          )}

          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E8EE26]/35 bg-[#181B1A] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.04em] text-[#E8EE26]">
              <Shield className="h-3.5 w-3.5 text-[#E8EE26]" aria-hidden="true" />
              Admin Moderation Console
            </span>
            <MaskText
              as="h1"
              lines={['Admin Dashboard']}
              className="font-editorial-display text-[clamp(2.25rem,5vw,4rem)] font-medium leading-[0.95] tracking-[-0.06em] text-[#F4EFE6]"
            />
            <p className="max-w-2xl text-sm leading-relaxed text-[#D6D2CA] sm:text-base">
              Signed in as <strong className="font-medium text-[#F4EFE6]">{user?.name}</strong>.
              Manage marketplace service categories and moderate provider listings safely with
              non-destructive soft-deactivation.
            </p>
          </div>

          {/* Hairline KPI Strip */}
          <div
            aria-label="Platform Overview"
            className="grid grid-cols-1 divide-y divide-white/10 border-y border-white/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
          >
            <div className="flex items-end justify-between py-5 sm:pr-6">
              <div>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[-0.02em] text-[#A8A39A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]" aria-hidden="true" />
                  Total Categories
                </p>
                <p className="mt-2 font-display text-5xl font-medium tracking-[-0.05em] tabular-nums text-[#F4EFE6]">
                  <AnimatedNumber value={categoriesPagination.total} />
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-white/30">
                01
              </span>
            </div>

            <div className="flex items-end justify-between py-5 sm:pl-6 lg:px-6">
              <div>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[-0.02em] text-[#A8A39A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
                  Active Categories (Page)
                </p>
                <p className="mt-2 font-display text-5xl font-medium tracking-[-0.05em] tabular-nums text-[#F4EFE6]">
                  <AnimatedNumber value={activeCategoryCount} />
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-white/30">
                02
              </span>
            </div>

            <div className="flex items-end justify-between py-5 sm:border-t sm:border-white/10 sm:pr-6 lg:border-t-0 lg:px-6">
              <div>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[-0.02em] text-[#A8A39A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D6D2CA]" aria-hidden="true" />
                  Total Listings
                </p>
                <p className="mt-2 font-display text-5xl font-medium tracking-[-0.05em] tabular-nums text-[#F4EFE6]">
                  <AnimatedNumber value={providersPagination.total} />
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-white/30">
                03
              </span>
            </div>

            <div className="flex items-end justify-between py-5 sm:border-t sm:border-white/10 sm:pl-6 lg:border-t-0">
              <div>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[-0.02em] text-[#A8A39A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
                  Active Listings (Page)
                </p>
                <p className="mt-2 font-display text-5xl font-medium tracking-[-0.05em] tabular-nums text-[#F4EFE6]">
                  <AnimatedNumber value={activeProviderCount} />
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-white/30">
                04
              </span>
            </div>
          </div>
        </section>

        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

        {isInitialLoading ? (
          <div role="status" aria-live="polite" className="space-y-6">
            <span className="sr-only">Loading categories and provider listings...</span>
            <Card className="space-y-4 p-6">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-16 w-full" />
            </Card>
            <Card className="space-y-4 p-6">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-32 w-full" />
            </Card>
          </div>
        ) : (
          <div className="space-y-12 pt-2">
            <CategoryManager
              categories={categories}
              pagination={categoriesPagination}
              onPageChange={setCategoriesPage}
              isLoading={isLoadingCategories}
              onCreateCategory={handleCreateCategory}
              onToggleCategoryStatus={handleToggleCategoryStatus}
            />
            <ListingModerationTable
              providers={providers}
              pagination={providersPagination}
              onPageChange={setProvidersPage}
              searchTerm={providerSearch}
              onSearchChange={handleProviderSearchChange}
              statusFilter={providerStatusFilter}
              onStatusFilterChange={handleProviderStatusFilterChange}
              isLoading={isLoadingProviders}
              onToggleProviderStatus={handleToggleProviderStatus}
            />
          </div>
        )}
      </EditorialPage>
    </PageContainer>
  );
}
