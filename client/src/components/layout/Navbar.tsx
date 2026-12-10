import { LogOut, Menu, Wrench, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Avatar, Button } from '../ui';
import { PageContainer } from './PageContainer';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!isAuthenticated || !user) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const roleDestination =
    user.role === 'ADMIN'
      ? { to: '/admin', label: 'Admin Dashboard' }
      : user.role === 'PROVIDER'
        ? { to: '/provider', label: 'Provider Workspace' }
        : { to: '/dashboard', label: 'Customer Dashboard' };

  const isRouteActive = (targetPath: string) =>
    targetPath === '/providers'
      ? pathname === '/providers' || pathname.startsWith('/providers/')
      : pathname === targetPath;

  const desktopLinkClass = (targetPath: string) =>
    `whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors xl:px-3 xl:text-sm ${
      isRouteActive(targetPath)
        ? 'bg-[#EBF0F6] font-semibold text-[#0F1E33]'
        : 'text-[#475569] hover:bg-[#EBF0F6]/65 hover:text-[#0F1E33]'
    }`;

  const mobileLinkClass = (targetPath: string) =>
    `inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isRouteActive(targetPath)
        ? 'bg-[#EBF0F6] font-semibold text-[#0F1E33]'
        : 'text-[#475569] hover:bg-[#EBF0F6]/65 hover:text-[#0F1E33]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E3DC] bg-[#FAF9F6]/90 backdrop-blur-md">
      <PageContainer className="flex h-16 items-center justify-between gap-3">
        <Link
          to={roleDestination.to}
          className="inline-flex min-w-0 items-center gap-2.5 text-base font-bold tracking-tight text-[#0F172A] lg:shrink-0 xl:text-lg"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F1E33] text-[#FAF9F6] ring-1 ring-[#C89B3C]/55 shadow-sm">
            <Wrench className="h-4 w-4 text-[#C89B3C]" aria-hidden="true" />
          </span>
          <span className="truncate font-serif-display">Home Service Marketplace</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex xl:gap-1.5" aria-label="Primary Navigation">
          <Link to={roleDestination.to} className={desktopLinkClass(roleDestination.to)}>
            {roleDestination.label}
          </Link>

          <Link to="/providers" className={desktopLinkClass('/providers')}>
            Find Providers
          </Link>

          {user.role === 'CUSTOMER' && (
            <Link to="/requests" className={desktopLinkClass('/requests')}>
              My Requests
            </Link>
          )}

          {user.role === 'PROVIDER' && (
            <>
              <Link
                to="/provider/requests"
                className={desktopLinkClass('/provider/requests')}
              >
                Incoming Requests
              </Link>
              <Link
                to="/provider/profile"
                className={desktopLinkClass('/provider/profile')}
              >
                My Profile
              </Link>
            </>
          )}

          <div className="ml-1.5 flex shrink-0 items-center gap-2 border-l border-[#E5E3DC] pl-2.5 xl:ml-2 xl:pl-3">
            <div
              title={`${user.name} (${user.role})`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#D5DFEC] bg-white py-1 pl-1 pr-2 xl:gap-2 xl:pr-2.5"
            >
              <Avatar name={user.name} size="sm" />
              <span className="whitespace-nowrap rounded-full bg-[#EBF0F6] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#0F1E33]">
                {user.role}
              </span>
            </div>

            <Button variant="secondary" size="sm" className="whitespace-nowrap shrink-0" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </Button>
          </div>
        </nav>

        <button
          type="button"
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-[#D5DFEC] bg-white text-[#0F172A] transition-colors hover:bg-[#EBF0F6] hover:text-[#0F1E33] lg:hidden"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-primary-nav"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </PageContainer>

      {mobileMenuOpen && (
        <nav
          id="mobile-primary-nav"
          className="border-t border-[#E5E3DC] bg-[#FAF9F6]/95 px-4 py-4 shadow-lg shadow-[rgba(15,30,51,0.08)] backdrop-blur-md lg:hidden"
          aria-label="Mobile Navigation"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3 rounded-xl border border-[#D5DFEC] bg-[#EBF0F6]/70 px-3 py-2.5">
              <Avatar name={user.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#0F172A]">
                  Signed in as {user.name}
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0F1E33]">
                  {user.role}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-1 border-b border-[#E5E3DC] pb-3">
              <Link
                to={roleDestination.to}
                onClick={() => setMobileMenuOpen(false)}
                className={mobileLinkClass(roleDestination.to)}
              >
                {roleDestination.label}
              </Link>
              <Link
                to="/providers"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileLinkClass('/providers')}
              >
                Find Providers
              </Link>

              {user.role === 'CUSTOMER' && (
                <Link
                  to="/requests"
                  onClick={() => setMobileMenuOpen(false)}
                  className={mobileLinkClass('/requests')}
                >
                  My Requests
                </Link>
              )}

              {user.role === 'PROVIDER' && (
                <>
                  <Link
                    to="/provider/requests"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileLinkClass('/provider/requests')}
                  >
                    Incoming Requests
                  </Link>
                  <Link
                    to="/provider/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileLinkClass('/provider/profile')}
                  >
                    My Profile
                  </Link>
                </>
              )}
            </div>

            <Button
              variant="secondary"
              size="md"
              className="w-full justify-center"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
