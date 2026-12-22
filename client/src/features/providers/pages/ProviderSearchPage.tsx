import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { SearchX, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pagination } from '../../../components/Pagination';
import { PageContainer } from '../../../components/layout';
import {
  Alert,
  Button,
  EmptyState,
  ProviderCardSkeleton,
} from '../../../components/ui';
import {
  EditorialPage,
  MaskText,
  TRIONN_EASE,
  editorialContainerVariants,
  editorialItemVariants,
} from '../../../lib/motion';
import { fetchCategories } from '../../../services/categories.api';
import { searchProviders } from '../../../services/providers.api';
import type { ServiceCategory } from '../../../types/category.types';
import type { PaginationMeta } from '../../../types/pagination.types';
import type { ProviderSearchFilters, PublicProvider } from '../../../types/provider.types';
import { ProviderCard } from '../components/ProviderCard';
import { ProviderDetailDrawer } from '../components/ProviderDetailDrawer';
import { ProviderFilters } from '../components/ProviderFilters';

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

const SEARCH_DEBOUNCE_MS = 300;

function buildFilterSearchParams(filters: ProviderSearchFilters): URLSearchParams {
  const nextParams = new URLSearchParams();
  if (filters.category?.trim()) {
    nextParams.set('category', filters.category.trim());
  }
  if (filters.area?.trim()) {
    nextParams.set('area', filters.area.trim());
  }
  if (filters.q?.trim()) {
    nextParams.set('q', filters.q.trim());
  }
  return nextParams;
}

export function ProviderSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const currentPage = Math.max(
    1,
    Number.parseInt(searchParams.get('page') ?? '1', 10) || 1
  );

  const [draftFilters, setDraftFilters] = useState<ProviderSearchFilters>({
    category: searchParams.get('category') ?? '',
    area: searchParams.get('area') ?? '',
    q: searchParams.get('q') ?? '',
  });
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [providers, setProviders] = useState<PublicProvider[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [drawerProvider, setDrawerProvider] = useState<PublicProvider | null>(null);

  const clearPendingDebounce = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return clearPendingDebounce;
  }, [clearPendingDebounce]);

  useEffect(() => {
    const paramCategory = searchParams.get('category') ?? '';
    const paramArea = searchParams.get('area') ?? '';
    const paramQ = searchParams.get('q') ?? '';

    setDraftFilters((prev) => {
      if (
        (prev.category ?? '').trim() === paramCategory &&
        (prev.area ?? '').trim() === paramArea &&
        (prev.q ?? '').trim() === paramQ
      ) {
        return prev;
      }
      return {
        category: paramCategory,
        area: paramArea,
        q: paramQ,
      };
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
    const controller = new AbortController();
    setIsLoading(true);
    setErrorMessage(null);

    const category = searchParams.get('category') ?? undefined;
    const area = searchParams.get('area') ?? undefined;
    const q = searchParams.get('q') ?? undefined;

    searchProviders(
      {
        category,
        area,
        q,
        ...(currentPage > 1 ? { page: currentPage } : {}),
      },
      { signal: controller.signal }
    )
      .then((res) => {
        if (!active || controller.signal.aborted) {
          return;
        }
        const items = Array.isArray(res?.data?.items) ? res.data.items : [];
        const meta = res?.data?.pagination ?? {
          page: currentPage,
          limit: 12,
          total: items.length,
          totalPages: items.length > 0 ? 1 : 0,
          hasNextPage: false,
          hasPrevPage: currentPage > 1,
        };

        if (items.length === 0 && currentPage > 1) {
          const nextParams = new URLSearchParams(searchParams);
          if (currentPage - 1 <= 1) {
            nextParams.delete('page');
          } else {
            nextParams.set('page', String(currentPage - 1));
          }
          setSearchParams(nextParams, { replace: true });
          return;
        }

        setProviders(items);
        setPagination(meta);
      })
      .catch((error: unknown) => {
        if (
          controller.signal.aborted ||
          (error instanceof DOMException && error.name === 'AbortError') ||
          (error instanceof Error && error.name === 'AbortError')
        ) {
          return;
        }
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Unable to load service providers right now.'
          );
        }
      })
      .finally(() => {
        if (active && !controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [searchParams, currentPage, setSearchParams]);

  const handleFiltersChange = (nextFilters: ProviderSearchFilters) => {
    const categoryChanged =
      (nextFilters.category ?? '') !== (draftFilters.category ?? '');
    setDraftFilters(nextFilters);
    clearPendingDebounce();

    if (categoryChanged) {
      setSearchParams(buildFilterSearchParams(nextFilters));
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      const nextParams = buildFilterSearchParams(nextFilters);
      const currentWithoutPage = buildFilterSearchParams({
        category: searchParams.get('category') ?? '',
        area: searchParams.get('area') ?? '',
        q: searchParams.get('q') ?? '',
      });
      if (
        nextParams.toString() !== currentWithoutPage.toString() ||
        currentPage !== 1
      ) {
        setSearchParams(nextParams);
      }
    }, SEARCH_DEBOUNCE_MS);
  };

  const applyFilters = () => {
    clearPendingDebounce();
    setSearchParams(buildFilterSearchParams(draftFilters));
  };

  const resetFilters = () => {
    clearPendingDebounce();
    setDraftFilters({ category: '', area: '', q: '' });
    setSearchParams(new URLSearchParams());
  };

  const removeSingleFilter = (key: keyof ProviderSearchFilters) => {
    clearPendingDebounce();
    const nextFilters: ProviderSearchFilters = {
      category: searchParams.get('category') ?? '',
      area: searchParams.get('area') ?? '',
      q: searchParams.get('q') ?? '',
      [key]: '',
    };
    setDraftFilters(nextFilters);
    setSearchParams(buildFilterSearchParams(nextFilters));
  };

  const handlePageChange = (nextPage: number) => {
    clearPendingDebounce();
    const nextParams = new URLSearchParams(searchParams);
    if (nextPage <= 1) {
      nextParams.delete('page');
    } else {
      nextParams.set('page', String(nextPage));
    }
    setSearchParams(nextParams);
  };

  const activeCategory = (searchParams.get('category') ?? '').trim();
  const activeArea = (searchParams.get('area') ?? '').trim();
  const activeQ = (searchParams.get('q') ?? '').trim();
  const activeCategoryName =
    categories.find((cat) => cat.slug === activeCategory || cat.id === activeCategory)?.name ??
    activeCategory;
  const hasActiveFilters = Boolean(activeCategory || activeArea || activeQ);

  const activeChips = [
    activeCategory
      ? {
          key: 'category' as const,
          label: `Category: ${activeCategoryName}`,
          ariaLabel: `Remove Category filter ${activeCategoryName}`,
        }
      : null,
    activeArea
      ? {
          key: 'area' as const,
          label: `Area: ${activeArea}`,
          ariaLabel: `Remove Area filter ${activeArea}`,
        }
      : null,
    activeQ
      ? {
          key: 'q' as const,
          label: `Keyword: ${activeQ}`,
          ariaLabel: `Remove Keyword filter ${activeQ}`,
        }
      : null,
  ].filter((chip): chip is NonNullable<typeof chip> => chip !== null);

  return (
    <PageContainer className="py-8 sm:py-10">
      <EditorialPage className="space-y-7">
        <div className="space-y-2 border-b border-white/10 pb-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E8EE26]/35 bg-[#181B1A] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.04em] text-[#E8EE26]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]" aria-hidden="true" />
            Provider Directory
          </span>
          <MaskText
            as="h1"
            lines={['Find Local Specialists']}
            className="pt-1 font-editorial-display text-[clamp(2rem,5vw,3.75rem)] font-medium leading-[0.95] tracking-[-0.06em] text-[#F4EFE6]"
          />
          <p className="text-sm text-[#D6D2CA] sm:text-base">
            Filter verified professionals by trade, neighborhood, or service.
          </p>
        </div>

        <ProviderFilters
          categories={categories}
          filters={draftFilters}
          onChange={handleFiltersChange}
          onSubmit={applyFilters}
          onReset={resetFilters}
          isLoading={isLoading}
        />

        {hasActiveFilters && (
          <div
            role="region"
            aria-label="Active search filters"
            className="flex flex-wrap items-center gap-2"
          >
            <span className="font-mono text-xs uppercase tracking-[-0.04em] text-[#9A9A9A]">
              Active filters:
            </span>

            <AnimatePresence mode="popLayout">
              {activeChips.map((chip) => (
                <motion.button
                  key={chip.key}
                  layout
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: TRIONN_EASE }}
                  type="button"
                  onClick={() => removeSingleFilter(chip.key)}
                  aria-label={chip.ariaLabel}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#E8EE26] px-3.5 py-1 font-mono text-xs font-bold text-[#121413] transition-colors hover:bg-[#DCE31E] sm:min-h-[32px]"
                >
                  <span>{chip.label}</span>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </motion.button>
              ))}
            </AnimatePresence>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[44px] items-center px-2.5 font-mono text-xs uppercase tracking-[-0.04em] text-[#D8D8D8] underline underline-offset-4 transition-colors hover:text-[#FFFFFF] sm:min-h-[32px]"
            >
              Clear all
            </button>
          </div>
        )}

        {errorMessage && (
          <Alert variant="error" title="Search Failed">
            {errorMessage}
          </Alert>
        )}

        {isLoading && (
          <div
            role="status"
            aria-live="polite"
            className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-3"
          >
            <span className="sr-only">Searching providers...</span>
            {Array.from({ length: 6 }).map((_, index) => (
              <ProviderCardSkeleton key={index} />
            ))}
          </div>
        )}

        {!isLoading && !errorMessage && providers.length === 0 && (
          <EmptyState
            icon={<SearchX className="h-6 w-6" />}
            title="No specialists match those filters yet"
            description="No specialists match those filters yet—try widening your area or clearing a filter."
            action={
              <Button variant="secondary" onClick={resetFilters}>
                Reset Filters
              </Button>
            }
          />
        )}

        {!isLoading && !errorMessage && providers.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs uppercase tracking-[-0.04em] text-[#9A9A9A]">
                Showing <strong className="tabular-nums text-[#FFFFFF]">{providers.length}</strong>{' '}
                of <strong className="tabular-nums text-[#FFFFFF]">{pagination.total}</strong>{' '}
                {pagination.total === 1 ? 'specialist' : 'specialists'}
              </p>
            </div>
            <motion.div
              variants={prefersReducedMotion ? undefined : editorialContainerVariants}
              initial={prefersReducedMotion ? false : 'hidden'}
              animate="visible"
              className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-3"
            >
              {providers.map((provider, index) => (
                <motion.div
                  key={provider.id}
                  variants={prefersReducedMotion ? undefined : editorialItemVariants}
                  className="h-full"
                >
                  <ProviderCard
                    provider={provider}
                    priority={index < 3}
                    onQuickView={(selected) => setDrawerProvider(selected)}
                  />
                </motion.div>
              ))}
            </motion.div>
            <Pagination
              pagination={pagination}
              onPageChange={handlePageChange}
              isLoading={isLoading}
            />
          </div>
        )}
      </EditorialPage>

      <ProviderDetailDrawer
        provider={drawerProvider}
        onClose={() => setDrawerProvider(null)}
      />
    </PageContainer>
  );
}
