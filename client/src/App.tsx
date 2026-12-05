import {
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Inbox,
  Pencil,
  ShieldAlert,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { Footer, Navbar, PageContainer } from './components/layout';
import {
  Alert,
  Avatar,
  Card,
  CategoryIcon,
  EmptyState,
  RequestCardSkeleton,
  Skeleton,
  Spinner,
  StarRating,
  StatusBadge,
  ToastProvider,
} from './components/ui';
import { AuthProvider, useAuth } from './context/AuthContext';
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
      <div className="flex min-h-screen items-center justify-center gap-2 bg-[#FAF9F6] text-sm text-[#475569]">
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
  }, [isAuthenticated]);

  const pendingCount = requests.filter((req) => req.status === 'PENDING').length;
  const acceptedCount = requests.filter((req) => req.status === 'ACCEPTED').length;
  const completedCount = requests.filter((req) => req.status === 'COMPLETED').length;
  const recentRequests = requests.slice(0, 3);

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Hero Welcome Strip */}
        <section className="relative overflow-hidden rounded-2xl border border-[#C89B3C]/40 bg-gradient-to-br from-[#0F1E33] via-[#162B49] to-[#1B365D] p-6 text-[#FAF9F6] shadow-lg shadow-[rgba(15,30,51,0.2)] sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#C89B3C]/10 blur-2xl"
          />
          <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="space-y-3">
              <span className="inline-flex items-center rounded-full border border-[#C89B3C]/35 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-[#C89B3C]">
                Customer Portal
              </span>
              <h1 className="font-serif-display text-2xl font-bold tracking-tight text-[#FAF9F6] sm:text-3xl">
                Customer Dashboard
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                Welcome back, <strong className="text-[#FAF9F6]">{user?.name}</strong>. Browse
                local trades by category or keep track of your active home service requests.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/providers"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#0F1E33] shadow-sm transition-colors hover:bg-[#EBF0F6]"
              >
                Find a Specialist
              </Link>
              <Link
                to="/requests"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#C89B3C]/40 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-[#FAF9F6] backdrop-blur-sm transition-colors hover:bg-white/15"
              >
                My Requests
              </Link>
            </div>
          </div>
        </section>

        {/* KPI Metric Cards */}
        <section aria-label="Request Overview" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Pending Requests
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#0F172A]">
                {pendingCount}
              </p>
            </div>
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E] ring-1 ring-[#FDE68A]">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </span>
          </Card>

          <Card className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Active / Accepted Jobs
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#1B4D36]">
                {acceptedCount}
              </p>
            </div>
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF3EE] text-[#1B4D36] ring-1 ring-[#C6DFD1]">
              <Briefcase className="h-5 w-5" aria-hidden="true" />
            </span>
          </Card>

          <Card className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Completed Jobs
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#0F172A]">
                {completedCount}
              </p>
            </div>
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBF0F6] text-[#1B365D] ring-1 ring-[#D5DFEC]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
          </Card>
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
              <div key={index} className="surface-elevated rounded-2xl p-4">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="mt-4 h-4 w-24" />
                <Skeleton className="mt-2 h-3 w-full" />
              </div>
            ))}
          </div>
        )}

        {!isLoadingCategories && categories.length > 0 && (
          <section aria-labelledby="dashboard-categories-heading" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2
                  id="dashboard-categories-heading"
                  className="font-serif-display text-xl font-bold tracking-tight text-[#0F172A]"
                >
                  Service Categories
                </h2>
                <p className="mt-0.5 text-sm text-[#475569]">
                  Choose a trade to discover verified specialists in your neighborhood.
                </p>
              </div>
              <Link
                to="/providers"
                className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#1B365D] underline-offset-2 hover:text-[#132847] hover:underline sm:min-h-0"
              >
                View all providers
              </Link>
            </div>
            <CategoryGrid categories={categories} />
          </section>
        )}

        {/* Recent Requests Preview */}
        <section aria-labelledby="dashboard-recent-requests-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="dashboard-recent-requests-heading"
                className="font-serif-display text-xl font-bold tracking-tight text-[#0F172A]"
              >
                Recent Requests
              </h2>
              <p className="mt-0.5 text-sm text-[#475569]">
                Your latest submitted jobs and current statuses.
              </p>
            </div>
            <Link
              to="/requests"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#1B365D] underline-offset-2 hover:text-[#132847] hover:underline sm:min-h-0"
            >
              View all requests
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
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1B365D] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#132847]"
                >
                  Browse Providers
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {recentRequests.map((request) => (
                <Card
                  key={request.id}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <Avatar name={request.provider.name} size="sm" />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/providers/${encodeURIComponent(request.provider.id)}`}
                          className="truncate text-sm font-bold text-[#0F172A] underline-offset-2 hover:text-[#1B365D] hover:underline"
                        >
                          {request.provider.name}
                        </Link>
                        <span className="rounded-md bg-[#EBF0F6] px-2 py-0.5 text-[11px] font-semibold text-[#0F1E33]">
                          {request.provider.category.name}
                        </span>
                      </div>
                      <p className="line-clamp-1 text-xs text-[#475569]">
                        {request.serviceDescription}
                      </p>
                      <p className="flex items-center gap-1.5 text-[11px] text-[#475569]">
                        <CalendarClock className="h-3.5 w-3.5 text-[#1B365D]" aria-hidden="true" />
                        <span>{request.preferredTime}</span>
                        <span aria-hidden="true">&bull;</span>
                        <span>Submitted {formatDateTime(request.createdAt)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                    <StatusBadge status={request.status} />
                    <Link
                      to="/requests"
                      className="inline-flex min-h-[44px] items-center text-xs font-semibold text-[#1B365D] underline-offset-2 hover:text-[#132847] hover:underline sm:min-h-0"
                    >
                      Details
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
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
          setProfile(res.data?.provider ?? null);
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
  }, [isAuthenticated]);

  const pendingCount = requests.filter((req) => req.status === 'PENDING').length;
  const acceptedCount = requests.filter((req) => req.status === 'ACCEPTED').length;
  const completedCount = requests.filter((req) => req.status === 'COMPLETED').length;
  const recentRequests = requests.slice(0, 3);

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="relative overflow-hidden rounded-2xl border border-[#C89B3C]/40 bg-gradient-to-br from-[#0F1E33] via-[#162B49] to-[#1B365D] p-6 text-[#FAF9F6] shadow-lg shadow-[rgba(15,30,51,0.2)] sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#C89B3C]/10 blur-2xl"
          />
          <div className="relative z-10 space-y-4">
            <span className="inline-flex items-center rounded-full border border-[#C89B3C]/35 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-[#C89B3C]">
              Service Provider Portal
            </span>
            <h1 className="font-serif-display text-2xl font-bold tracking-tight text-[#FAF9F6] sm:text-3xl">
              Provider Workspace
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
              Welcome, <strong className="text-[#FAF9F6]">{user?.name}</strong>. Present your
              trade clearly, keep availability current, and respond to homeowners.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/provider/requests"
                className="inline-flex min-h-[44px] items-center rounded-lg bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#0F1E33] shadow-sm transition-colors hover:bg-[#EBF0F6]"
              >
                Incoming Requests
              </Link>
              <Link
                to="/provider/profile"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#C89B3C]/40 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-[#FAF9F6] backdrop-blur-sm transition-colors hover:bg-white/15"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                {profile ? 'Edit Profile & Availability' : 'Complete Provider Profile'}
              </Link>
              {profile && profile.isComplete && profile.activeStatus && (
                <Link
                  to={`/providers/${encodeURIComponent(profile.id)}`}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-[#C89B3C]/40 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-[#FAF9F6] backdrop-blur-sm transition-colors hover:bg-white/15"
                >
                  View Public Listing
                </Link>
              )}
            </div>
          </div>
        </section>

        {profile === null && (
          <Alert variant="warning" title="Profile Setup Required">
            Complete your service profile so customers can discover your listing in search.
          </Alert>
        )}

        {profile && !profile.activeStatus && (
          <Alert variant="warning" title="Listing Hidden by Moderation">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Your provider listing is currently deactivated by an administrator and hidden from
                public search. Historical service requests and reviews remain accessible.
              </span>
            </div>
          </Alert>
        )}

        {/* Current Status Header Card */}
        {profile && (
          <Card className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
            <div className="flex min-w-0 items-start gap-3.5">
              <CategoryIcon category={profile.category.slug || profile.category.name} size="lg" />
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-serif-display text-lg font-bold text-[#0F172A]">
                    {profile.category.name} &bull; {profile.serviceArea}
                  </h2>
                  <StatusBadge status={profile.availabilityStatus} />
                </div>
                <p className="text-sm text-[#475569]">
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
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#D5DFEC] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] shadow-sm transition-colors hover:border-[#1B365D]/40 hover:bg-[#EBF0F6] hover:text-[#0F1E33]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit Profile &amp; Availability
            </Link>
          </Card>
        )}

        {/* KPI Metric Cards */}
        <section aria-label="Workspace Metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Incoming Pending Requests
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#0F172A]">
                {pendingCount}
              </p>
            </div>
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E] ring-1 ring-[#FDE68A]">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </span>
          </Card>

          <Card className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Active Accepted Jobs
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#1B4D36]">
                {acceptedCount}
              </p>
            </div>
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF3EE] text-[#1B4D36] ring-1 ring-[#C6DFD1]">
              <Briefcase className="h-5 w-5" aria-hidden="true" />
            </span>
          </Card>

          <Card className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Completed Jobs
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#0F172A]">
                {completedCount}
              </p>
            </div>
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBF0F6] text-[#1B365D] ring-1 ring-[#D5DFEC]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
          </Card>
        </section>

        {/* Recent Incoming Requests Preview */}
        <section aria-labelledby="provider-recent-requests-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="provider-recent-requests-heading"
                className="font-serif-display text-xl font-bold tracking-tight text-[#0F172A]"
              >
                Recent Incoming Requests
              </h2>
              <p className="mt-0.5 text-sm text-[#475569]">
                Latest service requests sent to your listing.
              </p>
            </div>
            <Link
              to="/provider/requests"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#1B365D] underline-offset-2 hover:text-[#132847] hover:underline sm:min-h-0"
            >
              View all requests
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
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#D5DFEC] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-[#EBF0F6] hover:text-[#0F1E33]"
                >
                  Open Request Queue
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {recentRequests.map((request) => (
                <Card
                  key={request.id}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <Avatar name={request.customer.name} size="sm" />
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-sm font-bold text-[#0F172A]">
                        {request.customer.name}
                      </p>
                      <p className="line-clamp-1 text-xs text-[#475569]">
                        {request.serviceDescription}
                      </p>
                      <p className="flex items-center gap-1.5 text-[11px] text-[#475569]">
                        <CalendarClock className="h-3.5 w-3.5 text-[#1B365D]" aria-hidden="true" />
                        <span>{request.preferredTime}</span>
                        <span aria-hidden="true">&bull;</span>
                        <span>Submitted {formatDateTime(request.createdAt)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                    <StatusBadge status={request.status} />
                    <Link
                      to="/provider/requests"
                      className="inline-flex min-h-[44px] items-center text-xs font-semibold text-[#1B365D] underline-offset-2 hover:text-[#132847] hover:underline sm:min-h-0"
                    >
                      Manage
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </PageContainer>
  );
}

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-[#FAF9F6]">
          <Navbar />
          <main className="flex-1">
            <Routes>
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
          </main>
          <Footer />
        </div>
      </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
