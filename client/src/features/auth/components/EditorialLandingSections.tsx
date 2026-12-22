import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, ShieldCheck, Wrench } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getTradeList, handleImageError } from '../../../config/tradeMedia';

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const MARQUEE_ITEMS = [
  'DHA PHASE 5',
  'GULBERG III',
  'CLIFTON BLOCK 4',
  'MODEL TOWN',
  'BAHRIA ENCLAVE',
  'MASTER PLUMBING GUILD',
  'CERTIFIED ELECTRICAL COUNCIL',
  'BESPOKE MILLWORK COLLECTIVE',
  'INSURED FIELD STANDARD',
  'DIRECT HOMEOWNER DISPATCH',
] as const;

interface NarrativePhase {
  id: string;
  index: string;
  monoCode: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: readonly string[];
}

const NARRATIVE_PHASES: readonly NarrativePhase[] = [
  {
    id: 'phase-before',
    index: '( 1 )',
    monoCode: 'PHASE 01 // PRE-DISPATCH',
    title: 'Before the job.',
    subtitle: 'Instant match & upfront scope',
    description:
      'Filter vetted neighborhood specialists by trade, live availability, and verified track record. Define your problem, preferred arrival window, and private address once—no bidding wars or broker markups.',
    deliverables: [
      'Live availability badges',
      'Direct specialist contact',
      'Clear scope before dispatch',
    ],
  },
  {
    id: 'phase-during',
    index: '( 2 )',
    monoCode: 'PHASE 02 // EXECUTION',
    title: 'On the job.',
    subtitle: 'Live arrival & status tracking',
    description:
      'Follow every booking along an unambiguous three-stage rail from Requested to Accepted to Completed. High-stakes transitions are intentionally guarded with Hold-to-Confirm so nothing slips accidentally.',
    deliverables: [
      '01 Requested -> 02 Accepted -> 03 Completed',
      'Private homeowner-specialist coordination',
      'Cancel anytime while Pending',
    ],
  },
  {
    id: 'phase-after',
    index: '( 3 )',
    monoCode: 'PHASE 03 // HANDOVER',
    title: 'After the job.',
    subtitle: 'Inspection, warranty & receipt',
    description:
      'Once work is marked completed and inspected, verified homeowner reviews unlock exclusively for that finished job—building an accountable local craft record you can rely on next time.',
    deliverables: [
      'Completed-job-only verified reviews',
      'Permanent service history log',
      'Admin-moderated specialist directory',
    ],
  },
];

interface ProofSlide {
  id: string;
  quote: string;
  author: string;
  location: string;
  tradeCode: string;
  metricOneValue: string;
  metricOneLabel: string;
  metricTwoValue: string;
  metricTwoLabel: string;
}

const PROOF_SLIDES: readonly ProofSlide[] = [
  {
    id: 'proof-01',
    quote:
      'Our concealed kitchen manifold ruptured at dusk. Within forty-two minutes a licensed master plumber arrived with solid brass replacements, pressure-tested every line, and left the room spotless.',
    author: 'Nadia Farooq',
    location: 'DHA Phase 5 · Plumbing',
    tradeCode: 'TRD-01',
    metricOneValue: '42 min',
    metricOneLabel: 'AVERAGE ARRIVAL',
    metricTwoValue: '0',
    metricTwoLabel: 'BUDGET OVERRUNS',
  },
  {
    id: 'proof-02',
    quote:
      'Every walnut cabinet joint aligned to the millimeter. Seeing the specialist’s live schedule and past joinery portfolio upfront removed all the usual guesswork before we booked.',
    author: 'Tariq Mahmood',
    location: 'Gulberg III · Carpentry',
    tradeCode: 'TRD-02',
    metricOneValue: '4.98',
    metricOneLabel: 'CRAFT RATING',
    metricTwoValue: '100%',
    metricTwoLabel: 'UPFRONT SCOPE',
  },
  {
    id: 'proof-03',
    quote:
      'He rebalanced our main breaker board and installed architectural dimmers across three rooms in a single afternoon—labeled cleanly, load-tested, and tracked step-by-step in the portal.',
    author: 'Sana Siddiqui',
    location: 'Clifton Block 4 · Electrical',
    tradeCode: 'TRD-03',
    metricOneValue: '3.5 hrs',
    metricOneLabel: 'TURNAROUND TIME',
    metricTwoValue: '100%',
    metricTwoLabel: 'CODE VERIFIED',
  },
  {
    id: 'proof-04',
    quote:
      'From stone countertop fitting to final limewash trim, our renovation lead coordinated every milestone without a single surprise charge. Only completed jobs can leave reviews, and it shows.',
    author: 'Bilal Qureshi',
    location: 'Model Town · Renovation',
    tradeCode: 'TRD-04',
    metricOneValue: '14 days',
    metricOneLabel: 'ON-SCHEDULE HANDOVER',
    metricTwoValue: '0',
    metricTwoLabel: 'HIDDEN FEES',
  },
];

const EDITORIAL_PILLARS = [
  {
    index: '( 1 )',
    code: 'STD-01',
    title: 'Vetted Craftsmanship',
    description:
      'Every specialist listing is category-structured, active-moderated, and anchored to real post-completion homeowner ratings—never anonymous ad bids.',
  },
  {
    index: '( 2 )',
    code: 'STD-02',
    title: 'Transparent Pricing',
    description:
      'Communicate scope, preferred timing, and expectations directly with your neighborhood pro before work begins—zero middleman commissions.',
  },
  {
    index: '( 3 )',
    code: 'STD-03',
    title: 'Protected Booking',
    description:
      'Intentional Hold-to-Confirm safeguards on bookings, job acceptances, and cancellations ensure every commitment is deliberate and traceable.',
  },
] as const;

const TRUST_MEDALLIONS = [
  { label: 'VERIFIED PRO', sub: 'ID & TRADE CHECKED' },
  { label: 'INSURED WORK', sub: 'QUALITY ACCOUNTABILITY' },
  { label: '24/7 SUPPORT', sub: 'DIRECT DISPATCH DESK' },
] as const;

function MaskedEditorialLines({
  lines,
  as = 'h2',
  className = '',
}: {
  lines: readonly string[];
  as?: 'h2' | 'h3';
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const Tag = as;

  return (
    <Tag className={className}>
      {lines.map((line, index) => (
        <span key={`${line}-${index}`} className="block overflow-hidden pb-[0.06em]">
          <motion.span
            className="block"
            initial={prefersReducedMotion ? false : { y: '100%', opacity: 0.2 }}
            whileInView={{ y: '0%', opacity: 1 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.65,
              delay: prefersReducedMotion ? 0 : index * 0.08,
              ease: EDITORIAL_EASE,
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

function scrollToAuthPanel() {
  if (typeof document === 'undefined') {
    return;
  }
  const panel = document.getElementById('auth-panel');
  if (panel && typeof panel.scrollIntoView === 'function') {
    panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const firstInput = panel.querySelector<HTMLInputElement>('input:not([type="hidden"])');
    if (firstInput) {
      window.setTimeout(() => firstInput.focus({ preventScroll: true }), 420);
    }
  }
}

/**
 * Full-bleed primesec.ai-rhythm editorial landing sections rendered below the split-screen
 * Hero in AuthLayout, alternating Obsidian (#121413) and Warm Stone (#F4EFE6) bands.
 */
export function EditorialLandingSections() {
  const prefersReducedMotion = useReducedMotion();

  // Section B: active phase tracking via scroll observer + manual selection
  const [activePhaseIndex, setActivePhaseIndex] = useState(0);
  const phaseRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Section C: split sticky trade showcase state (all 7 trades: TRD-01..TRD-07)
  const showcaseTrades = getTradeList();
  const [activeTradeIndex, setActiveTradeIndex] = useState(0);
  const activeTrade = showcaseTrades[activeTradeIndex] ?? showcaseTrades[0];
  const formattedTradeCounter = `${String(activeTradeIndex + 1).padStart(2, '0')}/${String(
    showcaseTrades.length
  ).padStart(2, '0')}`;

  // Section D: single-card proof slider state
  const [proofIndex, setProofIndex] = useState(0);
  const activeProof = PROOF_SLIDES[proofIndex] ?? PROOF_SLIDES[0];

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-phase-index'));
            if (!Number.isNaN(idx)) {
              setActivePhaseIndex(idx);
            }
          }
        }
      },
      { rootMargin: '-32% 0px -45% 0px', threshold: 0.1 }
    );

    phaseRefs.current.forEach((node) => {
      if (node) {
        observer.observe(node);
      }
    });

    return () => observer.disconnect();
  }, []);

  const handleStepProof = (delta: number) => {
    setProofIndex((prev) => (prev + delta + PROOF_SLIDES.length) % PROOF_SLIDES.length);
  };

  const formattedProofCounter = `${String(proofIndex + 1).padStart(2, '0')}/${String(
    PROOF_SLIDES.length
  ).padStart(2, '0')}`;

  return (
    <div className="w-full">
      {/* ===================================================================== */}
      {/* A) MONOCHROME MARQUEE STRIP (OBSIDIAN #121413)                        */}
      {/* ===================================================================== */}
      <section
        aria-label="Neighborhoods and craft guilds served"
        data-testid="landing-marquee"
        className="w-full overflow-hidden border-y border-white/10 bg-[#121413] py-4"
      >
        <div className="flex w-max animate-editorial-marquee items-center gap-10 whitespace-nowrap opacity-50">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-10 font-mono text-[11px] uppercase tracking-[0.14em] text-[#D6D2CA]"
            >
              <span>{item}</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#D6D2CA]/60" />
            </span>
          ))}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* B) 3-PHASE SCROLL NARRATIVE (UNIFIED OBSIDIAN / CHARCOAL #161918)     */}
      {/* ===================================================================== */}
      <section
        aria-labelledby="landing-narrative-heading"
        data-testid="landing-phase-narrative"
        className="w-full border-b border-white/[0.08] bg-[#161918] py-20 text-[#D6D2CA] sm:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Sticky Left Index */}
            <div className="space-y-8 lg:sticky lg:top-24 lg:col-span-5">
              <div className="space-y-4">
                <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#E8EE26]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]" aria-hidden="true" />
                  <span>DISPATCH ARCHITECTURE</span>
                </p>
                <div id="landing-narrative-heading">
                  <MaskedEditorialLines
                    lines={['Built for every', 'stage of the job.']}
                    className="font-display text-4xl font-medium leading-[0.98] tracking-[-0.03em] text-[#F4EFE6] sm:text-5xl"
                  />
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#B8B5AD] sm:text-base">
                  A disciplined three-phase workflow engineered so homeowners and verified trades
                  stay aligned from first request to signed completion.
                </p>
              </div>

              {/* Interactive Phase Stepper Index */}
              <div className="border-t border-white/[0.08]" role="tablist" aria-label="Service phases">
                {NARRATIVE_PHASES.map((phase, idx) => {
                  const isActive = activePhaseIndex === idx;
                  return (
                    <button
                      key={phase.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActivePhaseIndex(idx);
                        phaseRefs.current[idx]?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'center',
                        });
                      }}
                      className={`group flex min-h-[52px] w-full items-center justify-between gap-3 border-b border-white/[0.08] py-3.5 text-left transition-colors ${
                        isActive ? 'text-[#F4EFE6]' : 'text-[#8F8D86] hover:text-[#D6D2CA]'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-2.5 w-2.5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            isActive
                              ? 'border-[#E8EE26] bg-[#E8EE26]'
                              : 'border-white/25 bg-transparent'
                          }`}
                        />
                        <span
                          className={`font-mono text-[11px] uppercase tracking-[0.06em] ${
                            isActive ? 'text-[#E8EE26]' : 'text-[#8F8D86]'
                          }`}
                        >
                          {phase.index}
                        </span>
                        <span className="font-display text-base font-medium tracking-[-0.02em]">
                          {phase.title}
                        </span>
                      </span>
                      <span
                        className={`font-mono text-[10px] uppercase tracking-[0.04em] ${
                          isActive ? 'text-[#E8EE26]' : 'text-[#8F8D86]'
                        }`}
                      >
                        {isActive ? 'ACTIVE' : `0${idx + 1}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Narrative Chapters */}
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08] lg:col-span-7">
              {NARRATIVE_PHASES.map((phase, idx) => {
                const isActive = activePhaseIndex === idx;
                return (
                  <div
                    key={phase.id}
                    ref={(el) => {
                      phaseRefs.current[idx] = el;
                    }}
                    data-phase-index={idx}
                    onMouseEnter={() => setActivePhaseIndex(idx)}
                    className={`relative py-10 transition-opacity duration-300 sm:py-12 ${
                      isActive ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-0 h-px transition-all duration-300 ${
                        isActive ? 'w-28 bg-[#E8EE26]' : 'w-0 bg-transparent'
                      }`}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#8F8D86]">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full transition-colors ${
                            isActive ? 'bg-[#E8EE26]' : 'bg-white/25'
                          }`}
                        />
                        <span className={isActive ? 'text-[#E8EE26]' : ''}>{phase.monoCode}</span>
                      </span>
                      <span className="font-mono text-xs text-[#8F8D86]">{phase.index}</span>
                    </div>

                    <h3 className="mt-4 font-display text-3xl font-medium leading-[1.0] tracking-[-0.03em] text-[#F4EFE6] sm:text-4xl">
                      {phase.title}
                    </h3>
                    <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.06em] text-[#8F8D86]">
                      {phase.subtitle}
                    </p>
                    <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D6D2CA] sm:text-base">
                      {phase.description}
                    </p>

                    <ul className="mt-6 flex flex-wrap gap-2">
                      {phase.deliverables.map((item) => (
                        <li
                          key={item}
                          className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.03em] transition-colors ${
                            isActive
                              ? 'border-[#E8EE26]/45 bg-[#121413] text-[#F4EFE6]'
                              : 'border-white/10 bg-[#121413]/60 text-[#B8B5AD]'
                          }`}
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* C) SPLIT STICKY TRADE SHOWCASE (OBSIDIAN #121413)                     */}
      {/* ===================================================================== */}
      <section
        aria-labelledby="landing-trades-heading"
        data-testid="landing-trade-showcase"
        className="w-full border-b border-white/10 bg-[#121413] py-20 text-[#F4EFE6] sm:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#E8EE26]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]" aria-hidden="true" />
                <span>07 CORE DISCIPLINES</span>
              </p>
              <div id="landing-trades-heading">
                <MaskedEditorialLines
                  lines={['Seven precision trades,', 'matched to the craft.']}
                  className="font-display text-4xl font-medium leading-[0.98] tracking-[-0.03em] text-[#F4EFE6] sm:text-5xl"
                />
              </div>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#D6D2CA]/65">
              TRD-01 THROUGH TRD-07 // SELECT TO INSPECT
            </p>
          </div>

          {/* Mobile / Tablet (< lg): Horizontal Snap-Scroll Trade Pills */}
          <div
            role="tablist"
            aria-label="Select trade discipline"
            className="mb-6 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 lg:hidden"
          >
            {showcaseTrades.map((trade, index) => {
              const isSelected = index === activeTradeIndex;
              return (
                <button
                  key={`mobile-${trade.key}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTradeIndex(index)}
                  className={`inline-flex min-h-[44px] shrink-0 snap-start items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.04em] transition-colors ${
                    isSelected
                      ? 'border-[#E8EE26] bg-[#E8EE26] font-bold text-[#121413]'
                      : 'border-white/15 bg-[#181B1A] text-[#D6D2CA] hover:border-[#E8EE26]/50'
                  }`}
                >
                  <span>{trade.code}</span>
                  <span>{trade.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Desktop Left Column (col-span-5): All 7 Selectable Trades */}
            <div className="hidden divide-y divide-white/10 border-y border-white/10 lg:col-span-5 lg:block">
              {showcaseTrades.map((trade, index) => {
                const isSelected = index === activeTradeIndex;
                return (
                  <button
                    key={trade.key}
                    type="button"
                    data-testid={`showcase-trade-${trade.key}`}
                    aria-pressed={isSelected}
                    onMouseEnter={() => setActiveTradeIndex(index)}
                    onFocus={() => setActiveTradeIndex(index)}
                    onClick={() => setActiveTradeIndex(index)}
                    className={`group relative flex w-full flex-col gap-1.5 py-4 text-left transition-colors duration-300 ${
                      isSelected ? 'text-[#F4EFE6]' : 'text-[#D6D2CA]/60 hover:text-[#F4EFE6]'
                    }`}
                  >
                    {/* Active Signal Volt top hairline indicator */}
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-0 h-px transition-all duration-300 ${
                        isSelected ? 'w-full bg-[#E8EE26]' : 'w-0 bg-white/25'
                      }`}
                    />

                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full transition-colors ${
                            isSelected ? 'bg-[#E8EE26]' : 'bg-white/20 group-hover:bg-white/50'
                          }`}
                        />
                        <span
                          className={`font-mono text-[11px] uppercase tracking-[0.08em] ${
                            isSelected ? 'text-[#E8EE26]' : 'text-[#D6D2CA]/70'
                          }`}
                        >
                          {trade.code}
                        </span>
                      </span>

                      <ArrowUpRight
                        aria-hidden="true"
                        className={`h-4 w-4 shrink-0 transition-transform duration-300 ${
                          isSelected
                            ? 'translate-x-0.5 -translate-y-0.5 text-[#E8EE26]'
                            : 'text-white/30 group-hover:text-white/70'
                        }`}
                      />
                    </div>

                    <h3 className="font-display text-xl font-medium tracking-[-0.03em] sm:text-2xl">
                      {trade.label}
                    </h3>

                    <p
                      className={`line-clamp-1 text-xs leading-relaxed transition-colors ${
                        isSelected ? 'text-[#D6D2CA]' : 'text-[#D6D2CA]/55'
                      }`}
                    >
                      {trade.shortSummary}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right Column (col-span-7, sticky top-24): High-Craft Framed 16:10 Trade Image */}
            <div className="lg:sticky lg:top-24 lg:col-span-7">
              <div className="relative overflow-hidden rounded-[10px] border border-white/10 bg-[#181B1A]">
                {/* Subtle Corner Viewfinder Bracket Ticks (Showcase Frame Only) */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-3 z-20 h-3.5 w-3.5 border-l border-t border-[#E8EE26]/75"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-3 z-20 h-3.5 w-3.5 border-r border-t border-[#E8EE26]/75"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 left-3 z-20 h-3.5 w-3.5 border-b border-l border-[#E8EE26]/75"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-3 z-20 h-3.5 w-3.5 border-b border-r border-[#E8EE26]/75"
                />

                {/* Crossfading 16:10 Image Canvas (head-safe object-[50%_20%]) */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#181B1A]">
                  <AnimatePresence initial={false}>
                    <motion.img
                      key={activeTrade.key}
                      data-testid="showcase-active-image"
                      data-trade-key={activeTrade.key}
                      src={activeTrade.cover}
                      alt={activeTrade.coverAlt}
                      loading="eager"
                      decoding="sync"
                      onError={handleImageError}
                      initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.45,
                        ease: EDITORIAL_EASE,
                      }}
                      className="absolute inset-0 h-full w-full object-cover object-[50%_20%]"
                    />
                  </AnimatePresence>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121413]/92 via-[#121413]/25 to-transparent"
                  />

                  {/* Top Trade Code Pill + Live 01/07 Counter */}
                  <div className="absolute left-5 right-5 top-5 z-20 flex items-center justify-between gap-2">
                    <span className="rounded-full border border-[#E8EE26]/50 bg-[#121413]/85 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#E8EE26] backdrop-blur-md">
                      {activeTrade.code} // {activeTrade.accentLabel}
                    </span>
                    <span
                      data-testid="showcase-trade-counter"
                      className="rounded-full border border-white/15 bg-[#121413]/85 px-3 py-1 font-mono text-[10px] font-medium tracking-[0.08em] text-[#F4EFE6] backdrop-blur-md"
                    >
                      {formattedTradeCounter}
                    </span>
                  </div>

                  {/* Bottom Caption Overlay + Book / Explore Trade CTA */}
                  <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-end sm:p-6">
                    <div className="min-w-0 space-y-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#D6D2CA]/75">
                        {activeTrade.shortSummary}
                      </p>
                      <p className="font-display text-2xl font-medium tracking-[-0.03em] text-[#F4EFE6]">
                        {activeTrade.label}
                      </p>
                    </div>

                    <Link
                      to={
                        activeTrade.slug
                          ? `/providers?category=${encodeURIComponent(activeTrade.slug)}`
                          : '/providers'
                      }
                      className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#E8EE26] px-5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#121413] transition-colors hover:bg-[#DCE31E] active:scale-[0.97]"
                    >
                      <span>Book / Explore Trade</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* D) SINGLE-CARD EDITORIAL PROOF SLIDER (UNIFIED DARK CARD #171A19)     */}
      {/* ===================================================================== */}
      <section
        aria-labelledby="landing-proof-heading"
        data-testid="landing-proof-slider"
        className="w-full border-b border-white/[0.08] bg-[#121413] py-20 text-[#D6D2CA] sm:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          {/* Header Row with Martian Mono Counter & Prev/Next Arrows */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
            <div className="space-y-2">
              <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#E8EE26]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]" aria-hidden="true" />
                <span>VERIFIED HOMEOWNER PROOF</span>
              </p>
              <h2
                id="landing-proof-heading"
                className="font-display text-3xl font-medium leading-[1.0] tracking-[-0.03em] text-[#F4EFE6] sm:text-4xl"
              >
                Measured on completed work.
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span
                data-testid="proof-slider-counter"
                className="font-mono text-xs font-medium tracking-[0.08em] text-[#F4EFE6]"
              >
                {formattedProofCounter}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStepProof(-1)}
                  aria-label="Previous homeowner quote"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/15 bg-[#171A19] text-[#F4EFE6] transition-colors hover:border-[#E8EE26] hover:text-[#E8EE26]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepProof(1)}
                  aria-label="Next homeowner quote"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/15 bg-[#171A19] text-[#F4EFE6] transition-colors hover:border-[#E8EE26] hover:text-[#E8EE26]"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Single Oversized Dark Editorial Proof Card */}
          <div className="pt-10 sm:pt-12">
            <div className="rounded-[12px] border border-white/10 bg-[#171A19] p-6 sm:p-10">
              <AnimatePresence mode="wait">
                <motion.article
                  key={activeProof.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.4, ease: EDITORIAL_EASE }}
                  className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12"
                >
                  <div className="space-y-6 lg:col-span-8">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#E8EE26]/35 bg-[#121413] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#E8EE26]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]" aria-hidden="true" />
                      <span>{activeProof.tradeCode} // COMPLETED JOB</span>
                    </span>

                    <blockquote className="font-display text-2xl font-medium leading-[1.15] tracking-[-0.03em] text-[#F4EFE6] sm:text-3xl lg:text-[2.25rem] lg:leading-[1.14]">
                      &ldquo;{activeProof.quote}&rdquo;
                    </blockquote>

                    <div className="flex flex-wrap items-center gap-3 pt-2 font-mono text-xs uppercase tracking-[0.06em] text-[#8F8D86]">
                      <span className="font-semibold text-[#F4EFE6]">{activeProof.author}</span>
                      <span aria-hidden="true">/</span>
                      <span>{activeProof.location}</span>
                    </div>
                  </div>

                  {/* 2 Bold Metric Callouts */}
                  <div className="grid grid-cols-2 divide-x divide-white/[0.08] border-t border-white/[0.08] pt-6 lg:col-span-4 lg:grid-cols-1 lg:divide-x-0 lg:divide-y lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                    <div className="pr-4 lg:pb-8 lg:pr-0">
                      <p className="font-display text-5xl font-medium leading-[0.95] tracking-[-0.04em] tabular-nums text-[#F4EFE6] sm:text-6xl">
                        {activeProof.metricOneValue}
                      </p>
                      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#8F8D86]">
                        {activeProof.metricOneLabel}
                      </p>
                    </div>
                    <div className="pl-4 lg:pl-0 lg:pt-8">
                      <p className="font-display text-5xl font-medium leading-[0.95] tracking-[-0.04em] tabular-nums text-[#F4EFE6] sm:text-6xl">
                        {activeProof.metricTwoValue}
                      </p>
                      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#8F8D86]">
                        {activeProof.metricTwoLabel}
                      </p>
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* E) NUMBERED PILLARS + EMBOSSED OBSIDIAN CLOSING BAND & FOOTER         */}
      {/* ===================================================================== */}
      <section
        aria-labelledby="landing-pillars-heading"
        data-testid="landing-pillars-footer"
        className="w-full bg-[#151817] pt-20 text-[#F4EFE6] sm:pt-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          {/* Numbered Pillars Header */}
          <div className="mb-12 space-y-3">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#E8EE26]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]" aria-hidden="true" />
              <span>THE SERVICE STANDARD</span>
            </p>
            <div id="landing-pillars-heading">
              <MaskedEditorialLines
                lines={['Three commitments.', 'Zero compromises.']}
                className="font-display text-4xl font-medium leading-[0.98] tracking-[-0.03em] text-[#F4EFE6] sm:text-5xl"
              />
            </div>
          </div>

          {/* 3 Numbered Pillars */}
          <div className="grid grid-cols-1 divide-y divide-white/[0.08] border-y border-white/[0.08] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {EDITORIAL_PILLARS.map((pillar) => (
              <div key={pillar.code} className="space-y-5 py-8 lg:px-8 lg:first:pl-0 lg:last:pr-0">
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.08em]">
                  <span className="text-[#E8EE26]">{pillar.index}</span>
                  <span className="text-[#8F8D86]">{pillar.code}</span>
                </div>
                <h3 className="font-display text-2xl font-medium tracking-[-0.03em] text-[#F4EFE6]">
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#B8B5AD]">{pillar.description}</p>
              </div>
            ))}
          </div>

          {/* Embossed Closing Band + Trust Medallions + Primary Signal Volt CTA */}
          <div className="my-16 rounded-[12px] border border-white/10 bg-[#181C1B] px-6 py-12 sm:my-20 sm:px-10 sm:py-16">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#E8EE26]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>PROTECTED BY HOLD-TO-CONFIRM</span>
                </span>
                <MaskedEditorialLines
                  lines={['Ready when your home', 'needs a master.']}
                  className="font-display text-4xl font-medium leading-[0.96] tracking-[-0.03em] text-[#F4EFE6] sm:text-5xl"
                />
                <p className="max-w-lg text-sm leading-relaxed text-[#B8B5AD] sm:text-base">
                  Sign in or register your homeowner or specialist account above to browse live
                  availability and send direct service requests.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={scrollToAuthPanel}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[#E8EE26] px-7 py-3 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#121413] transition-all duration-200 hover:bg-[#DCE31E] active:scale-[0.97]"
                  >
                    <span>Book a Specialist</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Subtle Metallic Hairline Circular Trust Medallions */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:col-span-5">
                {TRUST_MEDALLIONS.map((medallion) => (
                  <div
                    key={medallion.label}
                    className="flex aspect-square flex-col items-center justify-center rounded-full border border-white/15 bg-white/[0.02] p-3 text-center text-[#D6D2CA]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E8EE26]" aria-hidden="true" />
                    <span className="mt-2 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-[#F4EFE6] sm:text-[10px]">
                      {medallion.label}
                    </span>
                    <span className="mt-1 hidden font-mono text-[8px] uppercase tracking-[0.04em] text-[#8F8D86] sm:block">
                      {medallion.sub}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Clean Minimal Embossed Footer */}
          <footer className="flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] py-8 text-center sm:flex-row sm:text-left">
            <div className="inline-flex items-center gap-2.5 text-[#F4EFE6]">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-[7px] border border-[#E8EE26]/40 bg-[#121413] text-[#E8EE26]">
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="font-display text-sm font-medium tracking-[-0.03em]">
                Home Service Marketplace
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#8F8D86]">
              <span>TRD-01 — TRD-07</span>
              <span aria-hidden="true">&bull;</span>
              <span>VERIFIED LOCAL PROS</span>
              <span aria-hidden="true">&bull;</span>
              <span>OBSIDIAN DISPATCH</span>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
}
