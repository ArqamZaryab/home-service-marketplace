import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LogOut, Menu, Wrench, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  getActiveProviderTrade,
  subscribeActiveProviderTrade,
} from '../../lib/activeUserTrade';
import { TRIONN_EASE, TRIONN_FAST_TRANSITION } from '../../lib/motion';
import { Avatar, Button, formatActiveRoleBadge } from '../ui';
import { PageContainer } from './PageContainer';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [providerTrade, setProviderTrade] = useState<string | null>(() =>
    getActiveProviderTrade(user?.id)
  );
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    setProviderTrade(getActiveProviderTrade(user?.id));
    return subscribeActiveProviderTrade(user?.id, (nextTrade) => {
      setProviderTrade(nextTrade);
    });
  }, [user?.id]);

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

  const navLinks = [
    roleDestination,
    { to: '/providers', label: 'Find Providers' },
    ...(user.role === 'CUSTOMER' ? [{ to: '/requests', label: 'My Requests' }] : []),
    ...(user.role === 'PROVIDER'
      ? [
          { to: '/provider/requests', label: 'Incoming Requests' },
          { to: '/provider/profile', label: 'My Profile' },
        ]
      : []),
  ];

  const isRouteActive = (targetPath: string) =>
    targetPath === '/providers'
      ? pathname === '/providers' || pathname.startsWith('/providers/')
      : pathname === targetPath;

  const roleBadgeLabel = formatActiveRoleBadge(user.role, providerTrade);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#121413]/90 backdrop-blur-xl">
        <PageContainer className="flex h-16 items-center justify-between gap-3">
          <Link
            to={roleDestination.to}
            className="inline-flex min-w-0 items-center gap-3 text-[#F4EFE6] transition-opacity duration-300 hover:opacity-85 lg:shrink-0"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border border-[#E8EE26]/40 bg-[#181B1A] text-[#E8EE26]">
              <Wrench className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="truncate font-display text-base font-semibold tracking-[-0.04em] sm:text-lg">
              Home Service Marketplace
            </span>
          </Link>

          <nav
            className="hidden items-center gap-1 lg:flex xl:gap-1.5"
            aria-label="Primary Navigation"
          >
            {navLinks.map((item) => {
              const active = isRouteActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[-0.03em] transition-colors duration-300 ${
                    active ? 'font-bold text-[#121413]' : 'text-[#D6D2CA] hover:text-[#F4EFE6]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: TRIONN_EASE }}
                      className="absolute inset-0 -z-10 rounded-full bg-[#E8EE26]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}

            {/* Prominent Logged-In User Highlight Pill */}
            <div className="ml-2 flex shrink-0 items-center gap-2.5 border-l border-white/10 pl-3">
              <div
                data-testid="navbar-active-user"
                title={`${user.name} ${roleBadgeLabel}`}
                className="inline-flex max-w-[290px] shrink-0 items-center gap-2.5 rounded-full border border-[#E8EE26]/45 bg-[#181B1A] py-1 pl-1.5 pr-3"
              >
                <div className="relative shrink-0">
                  <Avatar name={user.name} size="sm" activeRing />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#22C55E] ring-2 ring-[#121413]"
                  />
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-xs font-medium text-[#F4EFE6]">{user.name}</p>
                  <p className="truncate font-mono text-[9px] font-medium uppercase tracking-[0.02em] text-[#E8EE26]">
                    {roleBadgeLabel}
                  </p>
                </div>
              </div>

              <Button
                variant="secondary"
                size="sm"
                className="shrink-0 whitespace-nowrap border-white/15 bg-[#181B1A] text-[#F4EFE6] hover:border-[#E8EE26]/50 hover:text-[#E8EE26]"
                onClick={handleLogout}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </Button>
            </div>
          </nav>

          <button
            type="button"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[#E8EE26]/40 bg-[#181B1A] text-[#F4EFE6] transition-colors duration-300 hover:border-[#E8EE26] hover:text-[#E8EE26] lg:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-primary-nav"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </PageContainer>
      </header>

      {/* Full-Height Slide-Out Obsidian Navigation Drawer (< lg viewports) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-primary-nav"
            aria-label="Mobile Navigation"
            initial={prefersReducedMotion ? false : { opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, x: '100%' }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.38, ease: TRIONN_EASE }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#121413]/95 px-6 pb-8 pt-5 backdrop-blur-xl lg:hidden"
          >
            <div className="space-y-8">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex min-w-0 items-center gap-3 rounded-[10px] border border-[#E8EE26]/45 bg-[#181B1A] px-3 py-2">
                  <div className="relative shrink-0">
                    <Avatar name={user.name} size="sm" activeRing />
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#22C55E] ring-2 ring-[#121413]"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-medium text-[#F4EFE6]">{user.name}</p>
                      <span className="rounded-full bg-[#E8EE26] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#121413]">
                        YOU
                      </span>
                    </div>
                    <p className="truncate font-mono text-[10px] uppercase tracking-[0.02em] text-[#E8EE26]">
                      {roleBadgeLabel}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#181B1A] text-[#F4EFE6] transition-colors hover:border-[#E8EE26]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-col">
                {navLinks.map((item, idx) => {
                  const active = isRouteActive(item.to);
                  return (
                    <motion.div
                      key={item.to}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        ...TRIONN_FAST_TRANSITION,
                        delay: prefersReducedMotion ? 0 : 0.05 * idx,
                      }}
                      className="editorial-row border-b border-white/10"
                    >
                      <Link
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex min-h-[56px] items-center justify-between py-3 font-display text-2xl font-medium tracking-[-0.04em] transition-transform duration-300 hover:translate-x-1 ${
                          active ? 'text-[#E8EE26]' : 'text-[#A8A39A] hover:text-[#F4EFE6]'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="font-mono text-xs uppercase tracking-[-0.04em]">
                          {active ? '● Active' : `0${idx + 1}`}
                        </span>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 border-t border-white/10 pt-5">
              <Button
                variant="volt"
                size="lg"
                className="w-full justify-center"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign Out
              </Button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
