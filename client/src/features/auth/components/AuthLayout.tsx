import { Check, Wrench } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CategoryIcon } from '../../../components/ui';

export interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  activeTab?: 'login' | 'register';
  linkState?: unknown;
}

const FEATURED_CATEGORIES = [
  'Plumbing',
  'Electrical',
  'Carpentry',
  'Painting',
  'Cleaning',
  'Repairs',
];

const TRUST_HIGHLIGHTS = [
  'Vetted local specialists',
  'Direct booking, no middlemen',
  'Reviews from completed jobs only',
];

/**
 * Full-bleed Midnight Navy front page hosting the editorial showcase and floating Warm White auth card.
 */
export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
  activeTab,
  linkState,
}: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-gradient-to-br from-[#0B1626] via-[#0F1E33] to-[#1B365D] text-[#FAF9F6]">
      {/* Subtle ambient brass/navy highlight in upper corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#C89B3C]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(27,54,93,0.45),transparent_55%)]"
      />
      {/* Ultra-faint architectural dot-grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045] [background-image:radial-gradient(#C89B3C_1px,transparent_1px)] [background-size:22px_22px]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-4 pt-5 pb-6 sm:px-6 sm:pt-6 lg:px-8">
        {/* Classic Top Brand Bar */}
        <header className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F1E33] ring-1 ring-[#C89B3C]/55 shadow-sm">
              <Wrench className="h-5 w-5 text-[#C89B3C]" aria-hidden="true" />
            </span>
            <span className="font-serif-display text-lg font-bold tracking-tight text-[#FAF9F6]">
              Home Service Marketplace
            </span>
          </div>

          <p className="hidden text-xs font-medium tracking-wide text-[#CBD5E1] sm:block">
            Neighborhood Specialists &middot; Verified Work
          </p>
        </header>

        {/* Centered Editorial Two-Column Stage */}
        <main className="my-auto grid grid-cols-1 gap-6 py-6 sm:py-8 lg:grid-cols-12 lg:grid-rows-[auto_auto] lg:gap-x-12 lg:gap-y-6 lg:py-10">
          {/* Concise Editorial Intro (renders top on mobile and top-left on desktop) */}
          <section
            aria-label="Home Service Marketplace Introduction"
            className="order-1 space-y-3 sm:space-y-4 lg:col-span-7 lg:row-start-1 lg:self-end"
          >
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C89B3C]">
              LOCAL HOME CRAFTSMANSHIP
            </p>

            <h1 className="font-serif-display text-3xl font-bold leading-[1.15] tracking-tight text-[#FAF9F6] sm:text-4xl xl:text-[2.75rem]">
              Skilled hands for every corner of your home.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
              Find dependable plumbers, electricians, carpenters, and more in your area—send a
              request directly and track every job from start to finish.
            </p>

            <div className="h-px w-16 bg-[#C89B3C]/45" aria-hidden="true" />
          </section>

          {/* Elevated Midnight Navy Floating Form Card (renders immediately below headline on 375px mobile, 5 cols centered on desktop) */}
          <section className="order-2 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-center">
            <div className="overflow-hidden rounded-2xl border border-[#C89B3C]/35 bg-[#12233B]/90 text-[#FAF9F6] shadow-[0_24px_60px_-15px_rgba(4,9,20,0.8)] backdrop-blur-md">
              <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-[#1B365D] via-[#C89B3C] to-[#1B365D]"
              />

              <div className="p-6 sm:p-8">
                {activeTab && (
                  <div
                    role="navigation"
                    aria-label="Authentication Mode"
                    className="mb-5 grid grid-cols-2 rounded-xl border border-[#C89B3C]/20 bg-[#0B1626] p-1"
                  >
                    <Link
                      to="/login"
                      state={linkState}
                      className={`inline-flex min-h-[44px] items-center justify-center rounded-lg text-sm font-semibold transition-all duration-200 ${
                        activeTab === 'login'
                          ? 'bg-[#1B365D] text-[#FAF9F6] shadow-sm ring-1 ring-[#C89B3C]/45'
                          : 'text-[#CBD5E1] hover:bg-[#162B49] hover:text-[#FAF9F6]'
                      }`}
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      state={linkState}
                      className={`inline-flex min-h-[44px] items-center justify-center rounded-lg text-sm font-semibold transition-all duration-200 ${
                        activeTab === 'register'
                          ? 'bg-[#1B365D] text-[#FAF9F6] shadow-sm ring-1 ring-[#C89B3C]/45'
                          : 'text-[#CBD5E1] hover:bg-[#162B49] hover:text-[#FAF9F6]'
                      }`}
                    >
                      Create Account
                    </Link>
                  </div>
                )}

                <div className="mb-5">
                  <h2 className="font-serif-display text-2xl font-bold tracking-tight text-[#FAF9F6] sm:text-[1.65rem]">
                    {title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">{subtitle}</p>
                </div>

                {children}

                {footer && (
                  <div className="mt-6 border-t border-white/10 pt-4 text-center text-sm text-[#CBD5E1]">
                    {footer}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 6-Category Showcase & 3 Trust Points (neatly below card on mobile, lower-left showcase on desktop) */}
          <section
            aria-label="Featured Home Trades and Trust Standards"
            className="order-3 space-y-5 lg:col-span-7 lg:row-start-2 lg:self-start"
          >
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {FEATURED_CATEGORIES.map((category) => (
                <div
                  key={category}
                  className="flex items-center gap-2.5 rounded-xl border border-white/[0.12] bg-white/[0.06] px-3 py-2.5 text-[#FAF9F6] backdrop-blur-sm"
                >
                  <CategoryIcon category={category} variant="dark" size="sm" />
                  <span className="truncate text-xs font-medium text-[#FAF9F6]">
                    {category}
                  </span>
                </div>
              ))}
            </div>

            <ul className="space-y-2">
              {TRUST_HIGHLIGHTS.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-center gap-2.5 text-sm text-[#CBD5E1]"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C89B3C]/15 text-[#C89B3C]"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </section>
        </main>

        <footer className="border-t border-white/10 pt-4 text-center text-xs text-[#CBD5E1]/80 sm:flex sm:items-center sm:justify-between sm:text-left">
          <p>Sign in required to browse specialists and manage service requests.</p>
          <p className="mt-1 sm:mt-0">Home Service Marketplace</p>
        </footer>
      </div>
    </div>
  );
}
