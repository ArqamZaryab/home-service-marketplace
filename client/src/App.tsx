import { AnimatePresence, MotionConfig } from 'framer-motion';
import {
  ArrowRight,
  CalendarClock,
  ClipboardList,
  Inbox,
  Pencil,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { Footer, Navbar, PageContainer, PageTransition } from './components/layout';
import {
  ActiveUserIdentityCard,
  Avatar,
  Card,
  CategoryIcon,
  CustomCursor,
  EmptyState,
  RequestCardSkeleton,
  Skeleton,
  Spinner,
  StarRating,
  StatusBadge,
  ToastProvider,
} from './components/ui';
import { getTradeList, getTradeMedia, handleImageError } from './config/tradeMedia';
import { AuthProvider, useAuth } from './context/AuthContext';
import { setActiveProviderTrade } from './lib/activeUserTrade';
import { AdminDashboardPage } from './features/admin/pages/AdminDashboardPage';
import { ForgotPasswordPage } from './features/auth/pages/ForgotPasswordPage';
import { LoginPage } from './features/auth/pages/LoginPage';
import { RegisterPage } from './features/auth/pages/RegisterPage';
import { ResetPasswordPage } from './features/auth/pages/ResetPasswordPage';
import { CategoryGrid } from './features/categories/components/CategoryGrid';
import { ProviderDetailPage } from './features/providers/pages/ProviderDetailPage';
import { ProviderProfilePage } from './features/providers/pages/ProviderProfilePage';
import { ProviderSearchPage } from './features/providers/pages/ProviderSearchPage';
import { RequestServiceSection } from './features/requests/components/RequestServiceSection';
import { CustomerRequestsPage } from './features/requests/pages/CustomerRequestsPage';
import { ProviderRequestsPage } from './features/requests/pages/ProviderRequestsPage';
import { RequestReviewAction } from './features/reviews/components/RequestReviewAction';
import { ReviewList } from './features/reviews/components/ReviewList';
import {
  AnimatedNumber,
  EditorialPage,
  InteractiveRow,
  MaskText,
} from './lib/motion';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { RoleGuard } from './routes/RoleGuard';
import { fetchCategories } from './services/categories.api';
import { fetchMyProviderProfile } from './services/providers.api';
import { fetchMyRequests } from './services/requests.api';
import type { ServiceCategory } from './types/category.types';
import type { ProviderOwnProfile } from './types/provider.types';
import type { ServiceRequest } from './types/request.types';
import { formatDateTime } from './utils/formatters';

function GuestOnlyRoute({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2.5 bg-[#0C0C0C] font-mono text-xs uppercase tracking-[-0.04em] text-[#D8D8D8]">
        <Spinner size="md" label="Restoring session" />
        <span>Loading your session...</span>
      </div>
    );
  }

  if (isAuthenticated && user) {
    const destination =
      user.role === 'ADMIN'
        ? '/admin'
        : user.role === 'PROVIDER'
          ? '/provider'
          : '/dashboard';
    return <Navigate to={destination} replace />;
  }

  return <>{children}</>;
}

function CustomerDashboardHome() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [quickQuery, setQuickQuery] = useState('');
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let active = true;
    setIsLoadingCategories(true);
    setIsLoadingRequests(true);

    fetchCategories()
      .then((response) => {
        if (active && Array.isArray(response?.data?.categories)) {
          setCategories(response.data.categories);
        }
      })
      .catch(() => {
        // Keep dashboard usable even if categories fail to load.
      })
      .finally(() => {
        if (active) {
          setIsLoadingCategories(false);
        }
      });

    fetchMyRequests({ limit: 20 })
      .then((response) => {
        if (active && Array.isArray(response?.data?.items)) {
          setRequests(response.data.items);
        }
      })
      .catch(() => {
        // Keep dashboard usable even if request summary fails to load.
      })
      .finally(() => {
        if (active) {
          setIsLoadingRequests(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.id]);

  const pendingCount = requests.filter((req) => req.status === 'PENDING').length;
  const acceptedCount = requests.filter((req) => req.status === 'ACCEPTED').length;
  const completedCount = requests.filter((req) => req.status === 'COMPLETED').length;
  const recentRequests = requests.slice(0, 3);

  const handleQuickSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = quickQuery.trim();
    navigate(trimmed ? `/providers?q=${encodeURIComponent(trimmed)}` : '/providers');
  };

  return (
    <PageContainer className="py-8 sm:py-10">
      <EditorialPage className="mx-auto max-w-6xl space-y-10">
        {/* Obsidian & Signal Volt Active User Header */}
        <section className="space-y-6">
          {user && (
            <ActiveUserIdentityCard
              user={user}
              subtitle="Verified homeowner workspace · direct booking enabled"
              action={
                <Link
                  to="/providers"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#E8EE26] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.05em] text-[#121413] transition-colors duration-300 hover:bg-[#DCE31E]"
                >
                  <span>Find a Specialist</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />
          )}

          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E8EE26]/35 bg-[#181B1A] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.04em] text-[#E8EE26]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
                Customer Portal
              </span>
              <MaskText
                as="h1"
                lines={['Customer Dashboard']}
                className="font-editorial-display text-[clamp(2.25rem,5vw,4rem)] font-medium leading-[0.95] tracking-[-0.06em] text-[#F4EFE6]"
              />
              <p className="max-w-2xl text-sm leading-relaxed text-[#D6D2CA] sm:text-base">
                Welcome back, <strong className="font-medium text-[#F4EFE6]">{user?.name}</strong>.
                Browse neighborhood craftspeople or monitor your active requests.
              </p>
            </div>

            <form
              onSubmit={handleQuickSearch}
              className="flex flex-col gap-2.5 sm:flex-row lg:col-span-5"
              role="search"
              aria-label="Quick specialist search"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8A39A]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Search trade, service, or area..."
                  aria-label="Search specialists"
                  className="min-h-[44px] w-full rounded-full border border-white/15 bg-[#181B1A] pl-10 pr-4 text-sm text-[#F4EFE6] placeholder:text-[#A8A39A] focus:border-[#E8EE26] focus:outline-none focus:ring-2 focus:ring-[#E8EE26]/25"
                />
              </div>
              <button
                type="submit"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full bg-[#E8EE26] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.05em] text-[#121413] transition-colors hover:bg-[#DCE31E] active:scale-[0.97]"
              >
                Search
              </button>
              <Link
                to="/requests"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#181B1A] px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.04em] text-[#F4EFE6] transition-colors duration-300 hover:border-[#E8EE26]/60 hover:text-[#E8EE26]"
              >
                My Requests
              </Link>
            </form>
          </div>

          {/* Quick 7-Trade Filter Strip (ALL + TRD-01..TRD-07) */}
          <nav
            aria-label="Quick trade filter"
            data-testid="dashboard-trade-strip"
            className="flex snap-x snap-mandatory items-center gap-2 overflow-x-auto pb-1"
          >
            <Link
              to="/providers"
              className="inline-flex min-h-[38px] shrink-0 snap-start items-center rounded-full border border-[#E8EE26] bg-[#E8EE26] px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#121413] transition-colors hover:bg-[#DCE31E]"
            >
              ALL
            </Link>
            {getTradeList().map((trade) => (
              <Link
                key={trade.key}
                to={
                  trade.slug
                    ? `/providers?category=${encodeURIComponent(trade.slug)}`
                    : '/providers'
                }
                className="inline-flex min-h-[38px] shrink-0 snap-start items-center rounded-full border border-white/15 bg-[#181B1A] px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-[#D6D2CA] transition-colors hover:border-[#E8EE26]/60 hover:text-[#E8EE26]"
              >
                {trade.tradeCode}
              </Link>
            ))}
          </nav>

          {/* Unified Dark Obsidian Active-Requests Status Strip */}
          <div
            aria-label="Active Request Lifecycle"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-white/10 bg-[#161918] px-4 py-3 text-[#F4EFE6] sm:px-5"
          >
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] sm:text-[11px]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8EE26]/45 bg-[#121413] px-2.5 py-1 text-[#E8EE26]">
                01 REQUESTED ({pendingCount})
              </span>
              <span aria-hidden="true" className="text-[#8F8D86]">
                &rarr;
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#121413] px-2.5 py-1 text-[#D6D2CA]">
                02 ACCEPTED ({acceptedCount})
              </span>
              <span aria-hidden="true" className="text-[#8F8D86]">
                &rarr;
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#121413] px-2.5 py-1 text-[#D6D2CA]">
                03 COMPLETED ({completedCount})
              </span>
            </div>
            <Link
              to="/requests"
              className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#E8EE26] underline underline-offset-4 hover:text-[#F4EFE6]"
            >
              <span>Track Live</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          {/* Zero-Box Hairline KPI Strip */}
          <div
            aria-label="Request Overview"
            className="grid grid-cols-1 divide-y divide-[#434343]/60 border-y border-[#434343]/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
          >
            <div className="flex items-end justify-between py-5 sm:pr-6">
              <div>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[-0.04em] text-[#9A9A9A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" aria-hidden="true" />
                  Pending Requests
                </p>
                <p className="mt-2 font-display text-5xl font-medium tracking-[-0.06em] tabular-nums text-[#FFFFFF]">
                  <AnimatedNumber value={pendingCount} />
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#434343]">
                01
              </span>
            </div>

            <div className="flex items-end justify-between py-5 sm:px-6">
              <div>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[-0.04em] text-[#9A9A9A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
                  Active / Accepted Jobs
                </p>
                <p className="mt-2 font-display text-5xl font-medium tracking-[-0.06em] tabular-nums text-[#FFFFFF]">
                  <AnimatedNumber value={acceptedCount} />
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#434343]">
                02
              </span>
            </div>

            <div className="flex items-end justify-between py-5 sm:pl-6">
              <div>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[-0.04em] text-[#9A9A9A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FFFFFF]" aria-hidden="true" />
                  Completed Jobs
                </p>
                <p className="mt-2 font-display text-5xl font-medium tracking-[-0.06em] tabular-nums text-[#FFFFFF]">
                  <AnimatedNumber value={completedCount} />
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#434343]">
                03
              </span>
            </div>
          </div>
        </section>

        {/* 6-Category Quick-Browse Grid */}
        {isLoadingCategories && (
          <div
            role="status"
            aria-live="polite"
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
          >
            <span className="sr-only">Loading service categories...</span>
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="surface-tonal p-4">
                <Skeleton className="h-10 w-10" />
                <Skeleton className="mt-4 h-4 w-24" />
                <Skeleton className="mt-2 h-3 w-full" />
              </div>
            ))}
          </div>
        )}

        {!isLoadingCategories && categories.length > 0 && (
          <section aria-labelledby="dashboard-categories-heading" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2
                  id="dashboard-categories-heading"
                  className="font-editorial-display text-2xl font-medium tracking-[-0.04em] text-[#FFFFFF] sm:text-3xl"
                >
                  Service Categories
                </h2>
                <p className="mt-1 text-sm text-[#9A9A9A]">
                  Choose a trade to discover verified specialists in your neighborhood.
                </p>
              </div>
              <Link
                to="/providers"
                className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs uppercase tracking-[-0.04em] text-[#FFFFFF] underline underline-offset-4 hover:text-[#D8D8D8] sm:min-h-0"
              >
                <span>View all providers</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <CategoryGrid categories={categories} />
          </section>
        )}

        {/* Recent Requests Preview (TRIONN Interactive Hover Divider Rows) */}
        <section aria-labelledby="dashboard-recent-requests-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="dashboard-recent-requests-heading"
                className="font-editorial-display text-2xl font-medium tracking-[-0.04em] text-[#FFFFFF] sm:text-3xl"
              >
                Recent Requests
              </h2>
              <p className="mt-1 text-sm text-[#9A9A9A]">
                Your latest submitted jobs and current statuses.
              </p>
            </div>
            <Link
              to="/requests"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs uppercase tracking-[-0.04em] text-[#FFFFFF] underline underline-offset-4 hover:text-[#D8D8D8] sm:min-h-0"
            >
              <span>View all requests</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {isLoadingRequests ? (
            <div role="status" aria-live="polite" className="space-y-3">
              <span className="sr-only">Loading recent requests...</span>
              <RequestCardSkeleton />
              <RequestCardSkeleton />
            </div>
          ) : recentRequests.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="h-6 w-6" />}
              title="No service requests yet"
              description="No service requests yet. Find a local specialist to book your first visit."
              action={
                <Link
                  to="/providers"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#000000] transition-colors hover:bg-[#E5E5E5]"
                >
                  Browse Providers
                </Link>
              }
            />
          ) : (
            <div>
              {recentRequests.map((request, idx) => {
                const trade = getTradeMedia(request.provider.category);
                return (
                  <InteractiveRow key={request.id} showTopDivider={idx === 0}>
                    <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="relative hidden h-12 w-16 shrink-0 overflow-hidden rounded-[6px] border border-[#E8EE26]/40 bg-[#121413] sm:block">
                          <img
                            src={trade.cover}
                            alt={trade.coverAlt}
                            loading="lazy"
                            decoding="async"
                            onError={handleImageError}
                            className="h-full w-full object-cover object-[50%_20%]"
                          />
                        </div>
                        <Avatar name={request.provider.name} size="sm" className="sm:hidden" />
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              to={`/providers/${encodeURIComponent(request.provider.id)}`}
                              className="truncate font-display text-base font-medium tracking-[-0.03em] text-[#F4EFE6] underline-offset-4 hover:text-[#E8EE26] hover:underline"
                            >
                              {request.provider.name}
                            </Link>
                            <span className="rounded-full bg-[#E8EE26] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.05em] text-[#121413]">
                              YOU
                            </span>
                            <span className="rounded-full border border-white/15 bg-[#181B1A] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[-0.02em] text-[#D6D2CA]">
                              {trade.code} &bull; {request.provider.category.name}
                            </span>
                          </div>
                          <p className="line-clamp-1 text-xs text-[#D6D2CA]">
                            {request.serviceDescription}
                          </p>
                          <p className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] uppercase tracking-[-0.04em] text-[#A8A39A]">
                            <CalendarClock className="h-3.5 w-3.5 text-[#E8EE26]" aria-hidden="true" />
                            <span>#{request.id.slice(0, 8)}</span>
                            <span aria-hidden="true">&bull;</span>
                            <span>{request.preferredTime}</span>
                            <span aria-hidden="true">&bull;</span>
                            <span>Submitted {formatDateTime(request.createdAt)}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                        <StatusBadge status={request.status} />
                        <Link
                          to="/requests"
                          className="inline-flex min-h-[44px] items-center font-mono text-xs uppercase tracking-[-0.04em] text-[#E8EE26] underline underline-offset-4 hover:text-[#F4EFE6] sm:min-h-0"
                        >
                          Details
                        </Link>
                      </div>
                    </div>
                  </InteractiveRow>
                );
              })}
            </div>
          )}
        </section>
      </EditorialPage>
    </PageContainer>
  );
}

function ProviderWorkspaceOverview() {
  const { user, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState<ProviderOwnProfile | null | undefined>(undefined);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let active = true;
    setIsLoadingRequests(true);

    fetchMyProviderProfile()
      .then((res) => {
        if (active) {
          const loaded = res.data?.provider ?? null;
          setProfile(loaded);
          if (loaded?.category?.name) {
            setActiveProviderTrade(user?.id, loaded.category.name);
          }
        }
      })
      .catch(() => {
        if (active) {
          setProfile(null);
        }
      });

    fetchMyRequests({ limit: 20 })
      .then((res) => {
        if (active && Array.isArray(res?.data?.items)) {
          setRequests(res.data.items);
        }
      })
      .catch(() => {
        // Keep workspace usable even if recent requests fail to load.
      })
      .finally(() => {
        if (active) {
          setIsLoadingRequests(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.id]);

  const pendingCount = requests.filter((req) => req.status === 'PENDING').length;
  const acceptedCount = requests.filter((req) => req.status === 'ACCEPTED').length;
  const completedCount = requests.filter((req) => req.status === 'COMPLETED').length;
  const recentRequests = requests.slice(0, 3);

  return (
    <PageContainer className="py-8 sm:py-10">
      <EditorialPage className="mx-auto max-w-5xl space-y-8">
        <section className="space-y-6">
          {user && (
            <ActiveUserIdentityCard
              user={user}
              tradeCategory={profile?.category?.name ?? null}
              subtitle={
                profile
                  ? `${profile.category.name} specialist · Serving ${profile.serviceArea}`
                  : 'Complete your provider profile to appear in homeowner search'
              }
              action={
                <Link
                  to="/provider/requests"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#E8EE26] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.05em] text-[#121413] transition-colors hover:bg-[#DCE31E]"
                >
                  <span>Incoming Requests</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />
          )}

          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E8EE26]/35 bg-[#181B1A] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.04em] text-[#E8EE26]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
              Service Provider Portal
            </span>
            <MaskText
              as="h1"
              lines={['Provider Workspace']}
              className="font-editorial-display text-[clamp(2.25rem,5vw,4rem)] font-medium leading-[0.95] tracking-[-0.06em] text-[#F4EFE6]"
            />
            <p className="max-w-2xl text-sm leading-relaxed text-[#D6D2CA] sm:text-base">
              Welcome, <strong className="font-medium text-[#F4EFE6]">{user?.name}</strong>.
              Present your craft clearly, keep availability accurate, and respond to homeowners.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/provider/profile"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E8EE26]/45 bg-[#181B1A] px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.04em] text-[#E8EE26] transition-colors hover:border-[#E8EE26] hover:bg-[#E8EE26] hover:text-[#121413]"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                {profile ? 'Edit Profile & Availability' : 'Complete Provider Profile'}
              </Link>
              {profile && profile.isComplete && profile.activeStatus && (
                <Link
                  to={`/providers/${encodeURIComponent(profile.id)}`}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 bg-transparent px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.04em] text-[#D6D2CA] transition-colors hover:border-white/35 hover:text-[#F4EFE6]"
                >
                  View Public Listing
                </Link>
              )}
            </div>
          </div>

          {/* Zero-Box Hairline KPI Strip */}
          <div
            aria-label="Workspace Metrics"
            className="grid grid-cols-1 divide-y divide-[#434343]/60 border-y border-[#434343]/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
          >
            <div className="flex items-end justify-between py-5 sm:pr-6">
              <div>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[-0.04em] text-[#9A9A9A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" aria-hidden="true" />
                  Incoming Pending Requests
                </p>
                <p className="mt-2 font-display text-5xl font-medium tracking-[-0.06em] tabular-nums text-[#FFFFFF]">
                  <AnimatedNumber value={pendingCount} />
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#434343]">
                01
              </span>
            </div>

            <div className="flex items-end justify-between py-5 sm:px-6">
              <div>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[-0.04em] text-[#9A9A9A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
                  Active Accepted Jobs
                </p>
                <p className="mt-2 font-display text-5xl font-medium tracking-[-0.06em] tabular-nums text-[#FFFFFF]">
                  <AnimatedNumber value={acceptedCount} />
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#434343]">
                02
              </span>
            </div>

            <div className="flex items-end justify-between py-5 sm:pl-6">
              <div>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[-0.04em] text-[#9A9A9A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FFFFFF]" aria-hidden="true" />
                  Completed Jobs
                </p>
                <p className="mt-2 font-display text-5xl font-medium tracking-[-0.06em] tabular-nums text-[#FFFFFF]">
                  <AnimatedNumber value={completedCount} />
                </p>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#434343]">
                03
              </span>
            </div>
          </div>
        </section>

        {profile === null && (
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
                Profile Setup Required
              </p>
              <p className="text-sm leading-relaxed text-[#D8D8D8]">
                Complete your service profile so customers can discover your listing in search.
              </p>
            </div>
          </div>
        )}

        {profile && !profile.activeStatus && (
          <div
            role="alert"
            className="flex items-start gap-3.5 rounded-[7px] border border-[#EF4444]/45 bg-[#141414]/85 px-4 py-3.5 backdrop-blur-md"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" aria-hidden="true" />
            <div className="min-w-0 space-y-1">
              <p className="font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#FFFFFF]">
                Listing Hidden by Moderation
              </p>
              <p className="text-sm leading-relaxed text-[#D8D8D8]">
                Your provider listing is currently deactivated by an administrator and hidden from
                public search. Historical service requests and reviews remain accessible.
              </p>
            </div>
          </div>
        )}

        {/* Active Provider Own Listing Band with Trade Visual + YOU Highlight */}
        {profile && (() => {
          const trade = getTradeMedia(profile.category);
          return (
            <Card className="flex flex-col justify-between gap-4 border-[#E8EE26]/50 bg-[#E8EE26]/[0.04] p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="flex min-w-0 items-start gap-4">
                <div className="relative hidden h-20 w-28 shrink-0 overflow-hidden rounded-[8px] border border-[#E8EE26]/40 bg-[#121413] sm:block">
                  <img
                    src={trade.cover}
                    alt={trade.coverAlt}
                    loading="eager"
                    onError={handleImageError}
                    className="h-full w-full object-cover object-[50%_20%]"
                  />
                </div>
                <CategoryIcon
                  category={profile.category.slug || profile.category.name}
                  size="lg"
                  className="sm:hidden"
                />
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#E8EE26] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#121413]">
                      YOU
                    </span>
                    <span className="rounded-full border border-[#E8EE26]/35 bg-[#121413] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.03em] text-[#E8EE26]">
                      {trade.tradeCode}
                    </span>
                    <StatusBadge status={profile.availabilityStatus} />
                  </div>
                  <h2 className="font-display text-xl font-medium tracking-[-0.03em] text-[#F4EFE6]">
                    {profile.category.name} &bull; {profile.serviceArea}
                  </h2>
                  <p className="text-sm text-[#D6D2CA]">
                    {profile.availabilityNote
                      ? `Schedule Note: ${profile.availabilityNote}`
                      : 'No availability note added yet.'}
                  </p>
                  <div className="pt-0.5">
                    <StarRating
                      rating={profile.averageRating}
                      reviewCount={profile.reviewCount}
                    />
                  </div>
                </div>
              </div>

              <Link
                to="/provider/profile"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#E8EE26] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.05em] text-[#121413] transition-colors hover:bg-[#DCE31E]"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Profile &amp; Portfolio
              </Link>
            </Card>
          );
        })()}

        {/* Recent Incoming Requests Preview */}
        <section aria-labelledby="provider-recent-requests-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="provider-recent-requests-heading"
                className="font-editorial-display text-2xl font-medium tracking-[-0.04em] text-[#FFFFFF] sm:text-3xl"
              >
                Recent Incoming Requests
              </h2>
              <p className="mt-1 text-sm text-[#9A9A9A]">
                Latest service requests sent to your listing.
              </p>
            </div>
            <Link
              to="/provider/requests"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs uppercase tracking-[-0.04em] text-[#FFFFFF] underline underline-offset-4 hover:text-[#D8D8D8] sm:min-h-0"
            >
              <span>View all requests</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {isLoadingRequests ? (
            <div role="status" aria-live="polite" className="space-y-3">
              <span className="sr-only">Loading incoming requests...</span>
              <RequestCardSkeleton />
              <RequestCardSkeleton />
            </div>
          ) : recentRequests.length === 0 ? (
            <EmptyState
              icon={<Inbox className="h-6 w-6" />}
              title="No incoming requests yet"
              description="Keep your profile active and availability up to date so local homeowners can reach out."
              action={
                <Link
                  to="/provider/requests"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/20 bg-[#141414] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:border-white/40 hover:bg-[#1A1A1A]"
                >
                  Open Request Queue
                </Link>
              }
            />
          ) : (
            <div>
              {recentRequests.map((request, idx) => (
                <InteractiveRow key={request.id} showTopDivider={idx === 0}>
                  <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-start gap-3">
                      <Avatar name={request.customer.name} size="sm" />
                      <div className="min-w-0 space-y-1">
                        <p className="truncate font-display text-base font-medium tracking-[-0.03em] text-[#FFFFFF]">
                          {request.customer.name}
                        </p>
                        <p className="line-clamp-1 text-xs text-[#D8D8D8]">
                          {request.serviceDescription}
                        </p>
                        <p className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] uppercase tracking-[-0.04em] text-[#9A9A9A]">
                          <CalendarClock className="h-3.5 w-3.5 text-[#9A9A9A]" aria-hidden="true" />
                          <span>{request.preferredTime}</span>
                          <span aria-hidden="true">&bull;</span>
                          <span>Submitted {formatDateTime(request.createdAt)}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                      <StatusBadge status={request.status} />
                      <Link
                        to="/provider/requests"
                        className="inline-flex min-h-[44px] items-center font-mono text-xs uppercase tracking-[-0.04em] text-[#FFFFFF] underline underline-offset-4 hover:text-[#D8D8D8] sm:min-h-0"
                      >
                        Manage
                      </Link>
                    </div>
                  </div>
                </InteractiveRow>
              ))}
            </div>
          )}
        </section>
      </EditorialPage>
    </PageContainer>
  );
}

const IS_JSDOM_TEST_ENV =
  typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);

function scrollToTopOnNavigation() {
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }
}

export function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    if (IS_JSDOM_TEST_ENV) {
      scrollToTopOnNavigation();
    }
  }, [location.pathname]);

  const routeContent = (
    <PageTransition key={location.pathname}>
      <Routes location={location} key={location.pathname}>
        {/* Authentication-first entry screen */}
        <Route
          path="/"
          element={
            <GuestOnlyRoute>
              <LoginPage />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/login"
          element={
            <GuestOnlyRoute>
              <LoginPage />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestOnlyRoute>
              <RegisterPage />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <GuestOnlyRoute>
              <ForgotPasswordPage />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/reset-password"
          element={
            <GuestOnlyRoute>
              <ResetPasswordPage />
            </GuestOnlyRoute>
          }
        />

        {/* Authenticated marketplace & dashboards */}
        <Route
          path="/providers"
          element={
            <ProtectedRoute>
              <ProviderSearchPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/providers/:id"
          element={
            <ProtectedRoute>
              <ProviderDetailPage
                renderRequestSection={(provider) => (
                  <RequestServiceSection
                    providerId={provider.id}
                    providerName={provider.name}
                    categoryName={provider.category.name}
                  />
                )}
                renderReviewsSection={(provider) => (
                  <ReviewList providerId={provider.id} />
                )}
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={['CUSTOMER']}>
                <CustomerDashboardHome />
              </RoleGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/requests"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={['CUSTOMER']}>
                <CustomerRequestsPage
                  renderReviewSection={({
                    request,
                    onReviewChanged,
                    onError,
                  }) => (
                    <RequestReviewAction
                      requestId={request.id}
                      providerName={request.provider.name}
                      initialReview={request.review ?? null}
                      onReviewChanged={onReviewChanged}
                      onError={onError}
                    />
                  )}
                />
              </RoleGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={['PROVIDER']}>
                <ProviderWorkspaceOverview />
              </RoleGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider/requests"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={['PROVIDER']}>
                <ProviderRequestsPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider/profile"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={['PROVIDER']}>
                <ProviderProfilePage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={['ADMIN']}>
                <AdminDashboardPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PageTransition>
  );

  if (IS_JSDOM_TEST_ENV) {
    return routeContent;
  }

  return (
    <AnimatePresence mode="wait" onExitComplete={scrollToTopOnNavigation}>
      {routeContent}
    </AnimatePresence>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CustomCursor />
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <div className="flex min-h-screen flex-col bg-[#121413] text-[#D6D2CA]">
              <Navbar />
              <main className="flex-1">
                <AnimatedRoutes />
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
