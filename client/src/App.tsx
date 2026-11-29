import { useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { Footer, Navbar, PageContainer } from './components/layout';
import { Alert, Card, Spinner, StarRating } from './components/ui';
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
import type { ServiceCategory } from './types/category.types';
import type { ProviderOwnProfile } from './types/provider.types';

function GuestOnlyRoute({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 bg-slate-50 text-sm text-slate-600">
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
  const { user } = useAuth();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  useEffect(() => {
    let active = true;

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

    return () => {
      active = false;
    };
  }, []);

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#064E3B] via-[#047857] to-[#065F46] p-6 text-white shadow-lg shadow-emerald-950/15 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#10B981]/20 blur-2xl"
          />
          <div className="relative z-10 space-y-4">
            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-[#D1FAE5]">
              Customer Portal
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Customer Dashboard
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-base">
              Welcome, <strong>{user?.name}</strong>. Browse service categories, explore verified
              local providers, and track your active service requests.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/providers"
                className="inline-flex items-center rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#064E3B] shadow-sm transition-colors hover:bg-[#D1FAE5]"
              >
                Find Providers
              </Link>
              <Link
                to="/requests"
                className="inline-flex items-center rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                My Requests
              </Link>
            </div>
          </div>
        </section>

        {isLoadingCategories && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Spinner size="sm" label="Loading service categories" />
            <span>Loading service categories...</span>
          </div>
        )}

        {!isLoadingCategories && categories.length > 0 && (
          <section aria-labelledby="dashboard-categories-heading" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2
                  id="dashboard-categories-heading"
                  className="text-xl font-bold tracking-tight text-[#0F172A]"
                >
                  Service Categories
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  Choose a category to discover specialists in your area.
                </p>
              </div>
              <Link
                to="/providers"
                className="text-sm font-semibold text-[#047857] underline-offset-2 hover:text-[#064E3B] hover:underline"
              >
                View all providers
              </Link>
            </div>
            <CategoryGrid categories={categories} />
          </section>
        )}
      </div>
    </PageContainer>
  );
}

function ProviderWorkspaceOverview() {
  const { user, token } = useAuth();
  const [profile, setProfile] = useState<ProviderOwnProfile | null | undefined>(undefined);

  useEffect(() => {
    if (!token) {
      return;
    }

    let active = true;
    fetchMyProviderProfile(token)
      .then((res) => {
        if (active) {
          setProfile(res.data.provider);
        }
      })
      .catch(() => {
        if (active) {
          setProfile(null);
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#064E3B] via-[#047857] to-[#065F46] p-6 text-white shadow-lg shadow-emerald-950/15 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#10B981]/20 blur-2xl"
          />
          <div className="relative z-10 space-y-4">
            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-[#D1FAE5]">
              Service Provider Portal
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Provider Workspace
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-base">
              Welcome, <strong>{user?.name}</strong>. Manage your public service listing and respond
              to incoming customer requests.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/provider/requests"
                className="inline-flex items-center rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#064E3B] shadow-sm transition-colors hover:bg-[#D1FAE5]"
              >
                Incoming Requests
              </Link>
              <Link
                to="/provider/profile"
                className="inline-flex items-center rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                {profile ? 'Edit Provider Profile' : 'Complete Provider Profile'}
              </Link>
              {profile && profile.isComplete && profile.activeStatus && (
                <Link
                  to={`/providers/${encodeURIComponent(profile.id)}`}
                  className="inline-flex items-center rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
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

        {profile && profile.isComplete && (
          <Alert variant="success" title="Profile Active">
            Listed in <strong>{profile.category.name}</strong> ({profile.serviceArea}).
          </Alert>
        )}

        {profile && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Primary Category
              </p>
              <p className="mt-1.5 text-base font-bold text-[#0F172A]">
                {profile.category.name}
              </p>
              <p className="mt-0.5 text-xs text-slate-600">{profile.serviceArea}</p>
            </Card>

            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Availability
              </p>
              <p className="mt-1.5 text-base font-bold text-[#064E3B]">
                {profile.availabilityStatus}
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                {profile.availabilityNote || 'No schedule note added'}
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Customer Rating
              </p>
              <div className="mt-2">
                <StarRating
                  rating={profile.averageRating}
                  reviewCount={profile.reviewCount}
                />
              </div>
            </Card>
          </div>
        )}
      </div>
    </PageContainer>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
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
    </AuthProvider>
  );
}

export default App;
