import { motion, useReducedMotion } from 'framer-motion';
import { Wrench } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { TRIONN_EASE, TRIONN_TRANSITION } from '../../../lib/motion';
import { CraftsmanReveal } from './CraftsmanReveal';
import { EditorialLandingSections } from './EditorialLandingSections';

export interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  activeTab?: 'login' | 'register';
  linkState?: unknown;
}

/**
 * Full-viewport split-screen editorial authentication layout in Obsidian (#121413),
 * Carved Marble (#D6D2CA), Deep Slate (#222B2E), Signal Volt (#E8EE26), and Martian Mono.
 */
export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
  activeTab,
  linkState,
}: AuthLayoutProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#121413] text-[#D6D2CA]">
      <div className="grid min-h-screen grid-cols-1 lg:min-h-[100svh] lg:grid-cols-12">
        {/* LEFT STAGE: Interactive Dual-Layer Craftsman Reveal + Editorial Framing */}
        <section
          aria-label="Craftsmanship Showcase"
          className="relative flex min-h-[380px] flex-col justify-between overflow-hidden border-b border-white/10 bg-[#121413] sm:min-h-[460px] lg:col-span-7 lg:min-h-0 lg:border-b-0 lg:border-r lg:border-white/10"
        >
          {/* Anchored Dual-Layer Statue -> Live Pro Reveal Canvas */}
          <div className="absolute inset-0">
            <CraftsmanReveal />
          </div>

          {/* Top Editorial Bar */}
          <header className="pointer-events-none relative z-30 flex items-center justify-between gap-4 px-5 py-5 sm:px-8 sm:py-6">
            <div className="pointer-events-auto flex min-w-0 items-center gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[7px] border border-white/10 bg-[#181B1A]/90 text-[#E8EE26] backdrop-blur-md">
                <Wrench className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block truncate font-display text-base font-medium tracking-[-0.04em] text-[#F4F1EA] sm:text-lg">
                  Home Service Marketplace
                </span>
                <span className="block font-mono text-[10px] uppercase tracking-[0.08em] text-[#D6D2CA]/65">
                  LOCAL SPECIALIST NETWORK
                </span>
              </div>
            </div>

            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-[#181B1A]/85 px-3.5 py-1.5 backdrop-blur-md sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#D6D2CA]">
                06 TRADES &bull; VERIFIED PROS
              </span>
            </div>
          </header>

          {/* Bottom-Left Editorial Headline & Martian Mono Metadata */}
          <div className="pointer-events-none relative z-30 mt-auto px-5 pb-6 pt-16 sm:px-8 sm:pb-8 lg:px-10 lg:pb-10">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#E8EE26]">
                <span className="inline-block h-px w-5 bg-[#E8EE26]" aria-hidden="true" />
                <span>FIELD CRAFT // VERIFIED DISPATCH</span>
              </p>

              <h2 className="mt-3 font-display text-4xl font-medium leading-[0.94] tracking-[-0.05em] text-[#F4F1EA] sm:text-5xl xl:text-[3.75rem]">
                Craftsmanship.
                <br />
                <span className="text-[#D6D2CA]">On Demand.</span>
              </h2>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-3.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#D6D2CA]/75 sm:text-[11px]">
                <span className="hidden items-center gap-1.5 lg:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]" aria-hidden="true" />
                  HOVER PORTRAIT TO REVEAL LIVE PRO
                </span>
                <span>DIRECT REQUESTS</span>
                <span>VERIFIED REVIEWS</span>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT STAGE: Elevated Matte/Glass Auth Panel */}
        <main className="relative flex flex-col justify-between bg-[#121413] px-5 py-8 sm:px-10 sm:py-10 lg:col-span-5 lg:overflow-y-auto lg:px-10 xl:px-14">
          {/* Subtle Deep Slate Atmospheric Wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,43,46,0.55)_0%,rgba(18,20,19,0)_62%)]"
          />

          <div className="relative z-10 flex flex-1 items-center justify-center py-2">
            <motion.section
              id="auth-panel"
              data-testid="auth-stage-card"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={TRIONN_TRANSITION}
              className="w-full max-w-[440px] rounded-[12px] border border-white/10 bg-[#181B1A]/90 p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)] backdrop-blur-md sm:p-8"
            >
              {/* Subtle Top Status Accent */}
              <div className="mb-5 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#D6D2CA]/60">
                <span>ACCESS // PORTAL</span>
                <span className="inline-flex items-center gap-1.5 text-[#D6D2CA]/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]" aria-hidden="true" />
                  SECURE SESSION
                </span>
              </div>

              {activeTab && (
                <div
                  role="navigation"
                  aria-label="Authentication Mode"
                  className="mb-6 grid grid-cols-2 rounded-[8px] border border-white/10 bg-[#121413] p-1"
                >
                  <Link
                    to="/login"
                    state={linkState}
                    className={`relative inline-flex min-h-[44px] items-center justify-center rounded-[6px] font-mono text-[11px] font-semibold uppercase tracking-[0.04em] transition-colors duration-300 ${
                      activeTab === 'login'
                        ? 'text-[#121413]'
                        : 'text-[#D6D2CA]/80 hover:text-[#F4F1EA]'
                    }`}
                  >
                    {activeTab === 'login' && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.35,
                          ease: TRIONN_EASE,
                        }}
                        className="absolute inset-0 rounded-[6px] bg-[#E8EE26]"
                      />
                    )}
                    <span className="relative z-10">Sign In</span>
                  </Link>
                  <Link
                    to="/register"
                    state={linkState}
                    className={`relative inline-flex min-h-[44px] items-center justify-center rounded-[6px] font-mono text-[11px] font-semibold uppercase tracking-[0.04em] transition-colors duration-300 ${
                      activeTab === 'register'
                        ? 'text-[#121413]'
                        : 'text-[#D6D2CA]/80 hover:text-[#F4F1EA]'
                    }`}
                  >
                    {activeTab === 'register' && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.35,
                          ease: TRIONN_EASE,
                        }}
                        className="absolute inset-0 rounded-[6px] bg-[#E8EE26]"
                      />
                    )}
                    <span className="relative z-10">Create Account</span>
                  </Link>
                </div>
              )}

              <div className="mb-6 border-b border-white/10 pb-4">
                <h1 className="font-display text-2xl font-medium tracking-[-0.04em] text-[#F4F1EA] sm:text-3xl">
                  {title}
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-[#D6D2CA]/80">{subtitle}</p>
              </div>

              {children}

              {footer && (
                <div className="mt-6 border-t border-white/10 pt-4 text-center text-sm text-[#D6D2CA]/80">
                  {footer}
                </div>
              )}
            </motion.section>
          </div>

          <footer className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 font-mono text-[10px] uppercase tracking-[0.06em] text-[#D6D2CA]/55">
            <span>SIGN IN REQUIRED TO BOOK</span>
            <span>SCROLL TO EXPLORE ↓</span>
          </footer>
        </main>
      </div>

      {/* primesec.ai-rhythm alternating Obsidian / Warm Stone editorial landing bands */}
      <EditorialLandingSections />
    </div>
  );
}
