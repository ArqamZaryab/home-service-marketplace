import { Shield } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { PageContainer } from '../../../components/layout';
import { Alert, Card, Spinner } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import {
  createAdminCategory,
  fetchAdminCategories,
  fetchAdminProviders,
  updateAdminCategory,
  updateAdminProviderStatus,
  type AdminCategory,
  type AdminProviderListing,
  type CreateAdminCategoryPayload,
} from '../../../services/admin.api';
import { CategoryManager } from '../components/CategoryManager';
import { ListingModerationTable } from '../components/ListingModerationTable';

export function AdminDashboardPage() {
  const { user, token } = useAuth();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [providers, setProviders] = useState<AdminProviderListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    if (!token) {
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [categoriesRes, providersRes] = await Promise.all([
        fetchAdminCategories(token),
        fetchAdminProviders(token),
      ]);
      setCategories(categoriesRes.data.categories);
      setProviders(providersRes.data.providers);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to load admin moderation data.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleCreateCategory = async (payload: CreateAdminCategoryPayload) => {
    if (!token) {
      return;
    }
    setStatusMessage(null);
    setErrorMessage(null);
    const response = await createAdminCategory(token, payload);
    setCategories((prev) =>
      [...prev, response.data.category].sort((a, b) => a.name.localeCompare(b.name))
    );
    setStatusMessage(`Category "${response.data.category.name}" created.`);
  };

  const handleToggleCategoryStatus = async (category: AdminCategory) => {
    if (!token) {
      return;
    }
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const response = await updateAdminCategory(token, category.id, {
        activeStatus: !category.activeStatus,
      });
      setCategories((prev) =>
        prev.map((item) => (item.id === category.id ? response.data.category : item))
      );
      setStatusMessage(
        `Category "${response.data.category.name}" ${
          response.data.category.activeStatus ? 'reactivated' : 'deactivated'
        }.`
      );
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to update service category.'
      );
    }
  };

  const handleToggleProviderStatus = async (provider: AdminProviderListing) => {
    if (!token) {
      return;
    }
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const response = await updateAdminProviderStatus(
        token,
        provider.id,
        !provider.activeStatus
      );
      setProviders((prev) =>
        prev.map((item) => (item.id === provider.id ? response.data.provider : item))
      );
      setStatusMessage(
        `Provider listing for "${response.data.provider.name}" ${
          response.data.provider.activeStatus ? 'reactivated' : 'deactivated'
        }.`
      );
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to update provider listing status.'
      );
    }
  };

  const activeCategoryCount = categories.filter((c) => c.activeStatus).length;
  const activeProviderCount = providers.filter((p) => p.activeStatus).length;

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#064E3B] via-[#047857] to-[#065F46] p-6 text-white shadow-lg shadow-emerald-950/15 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#10B981]/20 blur-2xl"
          />
          <div className="relative z-10 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-[#D1FAE5]">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Admin Moderation Console
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Admin Dashboard
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-base">
              Signed in as <strong>{user?.name}</strong>. Manage marketplace service categories
              and moderate provider listings safely with non-destructive soft-deactivation.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Categories
            </p>
            <p className="mt-1 text-2xl font-bold text-[#0F172A]">{categories.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Active Categories
            </p>
            <p className="mt-1 text-2xl font-bold text-[#047857]">{activeCategoryCount}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Listings
            </p>
            <p className="mt-1 text-2xl font-bold text-[#0F172A]">{providers.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Active Listings
            </p>
            <p className="mt-1 text-2xl font-bold text-[#047857]">{activeProviderCount}</p>
          </Card>
        </section>

        {statusMessage && <Alert variant="success">{statusMessage}</Alert>}
        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Spinner size="md" label="Loading admin console" />
            <span>Loading categories and provider listings...</span>
          </div>
        ) : (
          <div className="space-y-8">
            <CategoryManager
              categories={categories}
              onCreateCategory={handleCreateCategory}
              onToggleCategoryStatus={handleToggleCategoryStatus}
            />
            <ListingModerationTable
              providers={providers}
              onToggleProviderStatus={handleToggleProviderStatus}
            />
          </div>
        )}
      </div>
    </PageContainer>
  );
}
