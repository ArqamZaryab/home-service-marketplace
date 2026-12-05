import { CheckCircle2, Layers, Shield, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { PageContainer } from '../../../components/layout';
import { Alert, Card, Skeleton, useToast } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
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
      <div className="mx-auto max-w-6xl space-y-8">
        <section className="relative overflow-hidden rounded-2xl border border-[#C89B3C]/40 bg-gradient-to-br from-[#0F1E33] via-[#162B49] to-[#1B365D] p-6 text-[#FAF9F6] shadow-lg shadow-[rgba(15,30,51,0.2)] sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#C89B3C]/10 blur-2xl"
          />
          <div className="relative z-10 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C89B3C]/35 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-[#C89B3C]">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Admin Moderation Console
            </span>
            <h1 className="font-serif-display text-2xl font-bold tracking-tight text-[#FAF9F6] sm:text-3xl">
              Admin Dashboard
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
              Signed in as <strong className="text-[#FAF9F6]">{user?.name}</strong>. Manage
              marketplace service categories and moderate provider listings safely with
              non-destructive soft-deactivation.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Total Categories
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#0F172A]">
                {categoriesPagination.total}
              </p>
            </div>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBF0F6] text-[#1B365D]">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </span>
          </Card>

          <Card className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Active Categories (Page)
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#1B4D36]">
                {activeCategoryCount}
              </p>
            </div>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3EE] text-[#1B4D36]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
          </Card>

          <Card className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Total Listings
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#0F172A]">
                {providersPagination.total}
              </p>
            </div>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBF0F6] text-[#1B365D]">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
          </Card>

          <Card className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Active Listings (Page)
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#1B4D36]">
                {activeProviderCount}
              </p>
            </div>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3EE] text-[#1B4D36]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
          </Card>
        </section>

        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

        {isInitialLoading ? (
          <div role="status" aria-live="polite" className="space-y-6">
            <span className="sr-only">Loading categories and provider listings...</span>
            <Card className="space-y-4 p-6">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </Card>
            <Card className="space-y-4 p-6">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </Card>
          </div>
        ) : (
          <div className="space-y-8">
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
      </div>
    </PageContainer>
  );
}
