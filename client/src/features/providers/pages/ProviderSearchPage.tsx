import { SearchX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageContainer } from '../../../components/layout';
import { Alert, Button, Card, Spinner } from '../../../components/ui';
import { fetchCategories } from '../../../services/categories.api';
import { searchProviders } from '../../../services/providers.api';
import type { ServiceCategory } from '../../../types/category.types';
import type { ProviderSearchFilters, PublicProvider } from '../../../types/provider.types';
import { ProviderCard } from '../components/ProviderCard';
import { ProviderFilters } from '../components/ProviderFilters';

export function ProviderSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeFilters: ProviderSearchFilters = {
    category: searchParams.get('category') ?? '',
    area: searchParams.get('area') ?? '',
    q: searchParams.get('q') ?? '',
  };

  const [draftFilters, setDraftFilters] = useState<ProviderSearchFilters>(activeFilters);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [providers, setProviders] = useState<PublicProvider[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setDraftFilters({
      category: searchParams.get('category') ?? '',
      area: searchParams.get('area') ?? '',
      q: searchParams.get('q') ?? '',
    });
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((res) => {
        if (active) {
          setCategories(res.data.categories);
        }
      })
      .catch(() => {
        // Category dropdown remains usable with "All categories" if fetch fails.
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage(null);

    const category = searchParams.get('category') ?? undefined;
    const area = searchParams.get('area') ?? undefined;
    const q = searchParams.get('q') ?? undefined;

    searchProviders({ category, area, q })
      .then((res) => {
        if (active) {
          setProviders(res.data.providers);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Unable to load service providers right now.'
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
  }, [searchParams]);

  const applyFilters = () => {
    const nextParams = new URLSearchParams();
    if (draftFilters.category?.trim()) {
      nextParams.set('category', draftFilters.category.trim());
    }
    if (draftFilters.area?.trim()) {
      nextParams.set('area', draftFilters.area.trim());
    }
    if (draftFilters.q?.trim()) {
      nextParams.set('q', draftFilters.q.trim());
    }
    setSearchParams(nextParams);
  };

  const resetFilters = () => {
    setDraftFilters({ category: '', area: '', q: '' });
    setSearchParams(new URLSearchParams());
  };

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="space-y-6">
        <div className="space-y-1">
          <span className="inline-flex items-center rounded-full bg-[#D1FAE5]/75 px-3 py-1 text-xs font-semibold text-[#064E3B]">
            Provider Directory
          </span>
          <h1 className="pt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Find Local Service Providers
          </h1>
          <p className="text-sm text-slate-600 sm:text-base">
            Filter verified local listings by service category, neighborhood area, or keyword.
          </p>
        </div>

        <ProviderFilters
          categories={categories}
          filters={draftFilters}
          onChange={setDraftFilters}
          onSubmit={applyFilters}
          onReset={resetFilters}
          isLoading={isLoading}
        />

        {errorMessage && (
          <Alert variant="error" title="Search Failed">
            {errorMessage}
          </Alert>
        )}

        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-600">
            <Spinner size="md" label="Loading providers" />
            <span>Searching providers...</span>
          </div>
        )}

        {!isLoading && !errorMessage && providers.length === 0 && (
          <Card className="py-12 text-center">
            <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D1FAE5]/65 text-[#064E3B]">
              <SearchX className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              No matching providers found
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
              Try broadening your service area, removing a keyword, or viewing all categories.
            </p>
            <div className="mt-5">
              <Button variant="secondary" onClick={resetFilters}>
                Clear Filters
              </Button>
            </div>
          </Card>
        )}

        {!isLoading && !errorMessage && providers.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600">
                Showing <strong className="text-[#0F172A]">{providers.length}</strong>{' '}
                {providers.length === 1 ? 'provider' : 'providers'}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
              {providers.map((provider) => (
                <ProviderCard key={provider.id} provider={provider} />
              ))}
            </div>
          </div>
        )}
      </div>
    </PageContainer>
  );
}
