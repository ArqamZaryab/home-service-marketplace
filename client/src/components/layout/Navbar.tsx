import { LogOut, Menu, Wrench, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui';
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

  const desktopLinkClass = (targetPath: string) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      pathname === targetPath
        ? 'bg-[#D1FAE5]/75 font-semibold text-[#064E3B]'
        : 'text-slate-700 hover:bg-slate-100 hover:text-[#0F172A]'
    }`;

  const mobileLinkClass = (targetPath: string) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      pathname === targetPath
        ? 'bg-[#D1FAE5]/75 font-semibold text-[#064E3B]'
        : 'text-slate-700 hover:bg-slate-100 hover:text-[#0F172A]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <PageContainer className="flex h-16 items-center justify-between gap-4">
        <Link
          to={roleDestination.to}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0F172A]"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#064E3B] text-white shadow-sm shadow-emerald-950/20">
            <Wrench className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>Home Service Marketplace</span>
        </Link>

        <nav className="hidden items-center gap-2 sm:flex" aria-label="Primary Navigation">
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

          <span className="ml-1 rounded-full border border-emerald-200 bg-[#D1FAE5]/55 px-3 py-1 text-xs font-semibold text-[#064E3B]">
            {user.name} ({user.role})
          </span>

          <Button variant="secondary" size="sm" onClick={handleLogout}>
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </Button>
        </nav>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 sm:hidden"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </PageContainer>

      {mobileMenuOpen && (
        <nav
          className="border-t border-slate-200 bg-white px-4 py-3 sm:hidden"
          aria-label="Mobile Navigation"
        >
          <div className="flex flex-col gap-1.5">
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

            <div className="px-3 py-1.5 text-xs font-semibold text-[#064E3B]">
              Signed in as {user.name} ({user.role})
            </div>
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              Sign Out
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
