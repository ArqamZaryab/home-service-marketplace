import { Clock, ShieldCheck, Star, Wrench } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import authHeroImage from '../../../assets/auth-hero.jpg';

export interface AuthFormCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  activeTab?: 'login' | 'register';
}

const TRUST_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Verified Local Specialists',
    description: 'Connect with trusted plumbers, electricians, carpenters, painters, and cleaners.',
  },
  {
    icon: Clock,
    title: 'Clear Status Tracking',
    description: 'Follow every service request from submission through completion in one place.',
  },
  {
    icon: Star,
    title: 'Private Coordination',
    description: 'Your phone number and home address stay private to your active requests.',
  },
];

export function AuthFormCard({
  title,
  subtitle,
  children,
  footer,
  activeTab,
}: AuthFormCardProps) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] lg:grid lg:grid-cols-12">
      {/* Emerald Brand & Hero Showcase Panel */}
      <section
        aria-label="Home Service Marketplace Introduction"
        className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#064E3B] via-[#047857] to-[#065F46] px-6 py-8 text-white sm:px-10 lg:col-span-6 lg:px-12 lg:py-12 xl:col-span-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#10B981]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#D1FAE5]/15 blur-3xl"
        />

        <div className="relative z-10 mx-auto w-full max-w-xl space-y-6 lg:my-auto lg:space-y-8">
          <div className="inline-flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
              <Wrench className="h-5 w-5 text-[#D1FAE5]" aria-hidden="true" />
            </span>
            <div>
              <span className="block text-base font-bold tracking-tight text-white sm:text-lg">
                Home Service Marketplace
              </span>
              <span className="block text-xs font-medium text-[#D1FAE5]/90">
                Trusted Home Care &amp; Local Coordination
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl xl:text-4xl">
              Reliable home services, coordinated from one secure account.
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-emerald-50/90 sm:text-base">
              Sign in or create an account to connect with skilled local technicians, request
              scheduled visits, and manage every job with confidence.
            </p>
          </div>

          <div className="hidden overflow-hidden rounded-2xl border border-white/20 bg-white/10 shadow-2xl backdrop-blur-sm sm:block">
            <img
              src={authHeroImage}
              alt="Skilled home service technician inspecting a modern kitchen fixture"
              className="h-56 w-full object-cover object-center lg:h-64 xl:h-72"
            />
          </div>

          <ul className="hidden gap-3.5 sm:grid sm:grid-cols-3">
            {TRUST_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.title}
                  className="rounded-xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-sm"
                >
                  <Icon className="h-4 w-4 text-[#D1FAE5]" aria-hidden="true" />
                  <p className="mt-2 text-xs font-semibold text-white">{item.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-emerald-50/80">
                    {item.description}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative z-10 mt-6 hidden text-xs text-[#D1FAE5]/75 lg:block">
          Sign in required to browse service providers and submit requests.
        </p>
      </section>

      {/* Authentication Form Panel */}
      <section className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8 lg:col-span-6 lg:px-10 lg:py-12 xl:col-span-5">
        <div className="w-full max-w-md space-y-5">
          {activeTab && (
            <div
              role="navigation"
              aria-label="Authentication Mode"
              className="grid grid-cols-2 rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
            >
              <Link
                to="/login"
                className={`rounded-lg py-2 text-center text-sm font-semibold transition-all duration-200 ${
                  activeTab === 'login'
                    ? 'bg-[#D1FAE5]/70 text-[#064E3B] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={`rounded-lg py-2 text-center text-sm font-semibold transition-all duration-200 ${
                  activeTab === 'register'
                    ? 'bg-[#D1FAE5]/70 text-[#064E3B] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                Create Account
              </Link>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-emerald-950/[0.06] transition-all sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">{title}</h1>
              <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
            </div>

            {children}

            {footer && (
              <div className="mt-6 border-t border-slate-200 pt-4 text-center text-sm text-slate-600">
                {footer}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
