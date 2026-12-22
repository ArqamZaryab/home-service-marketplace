import type { SyntheticEvent } from 'react';

export type TradeMediaKey =
  | 'plumbing'
  | 'carpentry'
  | 'electrical'
  | 'renovation'
  | 'hvac'
  | 'painting'
  | 'cleaning'
  | 'default';

export interface TradeGalleryPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  isCustom?: boolean;
}

export interface TradeMediaEntry {
  key: TradeMediaKey;
  /** Short Martian Mono trade index code (e.g., "TRD-01"). */
  code: string;
  /** Full Martian Mono trade code label (e.g., "TRD-01 PLUMBING"). */
  tradeCode: string;
  /** Uppercase Martian Mono craft discipline tag. */
  accentLabel: string;
  /** Category slug for provider search filtering. */
  slug: string;
  /** Display trade title. */
  label: string;
  /** Role badge suffix for verified providers (e.g., "PLUMBER"). */
  roleLabel: string;
  /** Concise 1-line scope summary for showcases and headers. */
  shortSummary: string;
  /** Full editorial description. */
  description: string;
  /** Canonical local cover image path (alias of coverImage). */
  cover: string;
  /** Canonical local cover image path. */
  coverImage: string;
  coverAlt: string;
  gallery: readonly TradeGalleryPhoto[];
  aliases: readonly string[];
}

export const TRADE_MEDIA_REGISTRY: Record<TradeMediaKey, TradeMediaEntry> = {
  plumbing: {
    key: 'plumbing',
    code: 'TRD-01',
    tradeCode: 'TRD-01 PLUMBING',
    accentLabel: 'PLUMBING SYSTEMS',
    slug: 'plumbing',
    label: 'Plumbing',
    roleLabel: 'PLUMBER',
    shortSummary: 'Copper manifolds, brass fixtures & pressure-tested leak resolution.',
    description:
      'Pressure-tested copper manifolds, concealed wet-zone valves, and architectural brass fixture fitting with zero post-visit leaks.',
    cover: '/images/trades/plumber.jpg',
    coverImage: '/images/trades/plumber.jpg',
    coverAlt: 'Master plumber inspecting brushed copper and solid brass plumbing fixtures',
    aliases: ['plumber', 'plumbing', 'pipe', 'water', 'leak', 'drain', 'sanitary'],
    gallery: [
      {
        id: 'plumbing-1',
        src: '/images/trades/plumber.jpg',
        alt: 'Architectural copper and solid brass plumbing hardware',
        caption: 'Precision brass & copper fixture installation',
      },
      {
        id: 'plumbing-2',
        src: '/images/trades/plumber-work-1.jpg',
        alt: 'Residential copper manifold and solid brass shutoff valves',
        caption: 'Balanced manifold & pressure valve assembly',
      },
      {
        id: 'plumbing-3',
        src: '/images/trades/renovation.jpg',
        alt: 'Modern stone kitchen island with architectural wet-zone plumbing',
        caption: 'Kitchen & bath wet-zone rough-in and trim',
      },
      {
        id: 'plumbing-4',
        src: '/images/trades/repairs.jpg',
        alt: 'Precision steel hand tools arranged on dark slate bench',
        caption: 'Diagnostic leak testing & service tooling',
      },
    ],
  },
  carpentry: {
    key: 'carpentry',
    code: 'TRD-02',
    tradeCode: 'TRD-02 CARPENTRY',
    accentLabel: 'ARCHITECTURAL CARPENTRY',
    slug: 'carpentry',
    label: 'Carpentry',
    roleLabel: 'CARPENTER',
    shortSummary: 'Bespoke walnut millwork, cabinetry & precision timber joinery.',
    description:
      'Custom walnut millwork, solid timber joinery, bespoke cabinetry, and precision architectural doors fitted to the millimeter.',
    cover: '/images/trades/carpenter.jpg',
    coverImage: '/images/trades/carpenter.jpg',
    coverAlt: 'Master carpenter fitting precision dark walnut mortise-and-tenon joinery',
    aliases: [
      'carpenter',
      'carpentry',
      'woodwork',
      'woodworking',
      'cabinet',
      'cabinetry',
      'furniture',
      'joinery',
      'millwork',
    ],
    gallery: [
      {
        id: 'carpentry-1',
        src: '/images/trades/carpenter.jpg',
        alt: 'Dark walnut mortise-and-tenon joinery craftsmanship',
        caption: 'Hand-fitted mortise & tenon hardwood joinery',
      },
      {
        id: 'carpentry-2',
        src: '/images/trades/carpenter-work-1.jpg',
        alt: 'Bespoke walnut cabinetry with hand plane and brass square',
        caption: 'Custom cabinetry & hand-planed finish work',
      },
      {
        id: 'carpentry-3',
        src: '/images/trades/default.jpg',
        alt: 'Master craftsman inspecting architectural timber joinery',
        caption: 'Architectural doors, shelving & built-in storage',
      },
      {
        id: 'carpentry-4',
        src: '/images/trades/renovation.jpg',
        alt: 'Custom walnut kitchen millwork paired with stone surfaces',
        caption: 'Full interior millwork & trim installation',
      },
    ],
  },
  electrical: {
    key: 'electrical',
    code: 'TRD-03',
    tradeCode: 'TRD-03 ELECTRICAL',
    accentLabel: 'ELECTRICAL & LIGHTING',
    slug: 'electrical',
    label: 'Electrical',
    roleLabel: 'ELECTRICIAN',
    shortSummary: 'Breaker panels, architectural dimming & code-verified rewiring.',
    description:
      'Licensed breaker panel upgrades, architectural scene dimming, surge protection, and code-verified residential load balancing.',
    cover: '/images/trades/electrician.jpg',
    coverImage: '/images/trades/electrician.jpg',
    coverAlt: 'Master electrician working with architectural dimmer switches and circuit controls',
    aliases: ['electrician', 'electrical', 'wiring', 'panel', 'lighting', 'breaker', 'power'],
    gallery: [
      {
        id: 'electrical-1',
        src: '/images/trades/electrician.jpg',
        alt: 'Architectural brushed dimmer switches in warm studio light',
        caption: 'Architectural dimming & smart lighting control',
      },
      {
        id: 'electrical-2',
        src: '/images/trades/electrician-work-1.jpg',
        alt: 'Cleanly dressed residential electrical breaker panel',
        caption: 'Breaker panel upgrades & precision wiring',
      },
      {
        id: 'electrical-3',
        src: '/images/trades/hvac.jpg',
        alt: 'Climate controller diagnostics and dedicated low-voltage wiring',
        caption: 'Low-voltage automation & climate control circuits',
      },
      {
        id: 'electrical-4',
        src: '/images/trades/repairs.jpg',
        alt: 'Precision diagnostic hardware and electrical tools',
        caption: 'Circuit diagnostics & safety compliance checks',
      },
    ],
  },
  renovation: {
    key: 'renovation',
    code: 'TRD-04',
    tradeCode: 'TRD-04 RENOVATION',
    accentLabel: 'RENOVATION & MASONRY',
    slug: 'repairs',
    label: 'Renovation',
    roleLabel: 'RENOVATION PRO',
    shortSummary: 'Kitchen remodels, stone masonry, drywall & turnkey home repairs.',
    description:
      'Coordinated kitchen, bath, and masonry transformations—combining stone surfaces, structural millwork, drywall, and crisp finish execution.',
    cover: '/images/trades/renovation.jpg',
    coverImage: '/images/trades/renovation.jpg',
    coverAlt: 'Modern home renovation featuring dark veined marble island and custom millwork',
    aliases: [
      'renovation',
      'masonry',
      'remodel',
      'remodeling',
      'contractor',
      'general contracting',
      'brick',
      'drywall',
      'repairs',
      'repair',
      'handyman',
      'maintenance',
    ],
    gallery: [
      {
        id: 'renovation-1',
        src: '/images/trades/renovation.jpg',
        alt: 'Completed modern kitchen renovation with marble island and brass fixtures',
        caption: 'Turnkey kitchen & architectural interior remodels',
      },
      {
        id: 'renovation-2',
        src: '/images/trades/repairs.jpg',
        alt: 'Precision machined tools and architectural hardware on dark bench',
        caption: 'Structural hardware, masonry & precision repairs',
      },
      {
        id: 'renovation-3',
        src: '/images/trades/carpenter-work-1.jpg',
        alt: 'Bespoke walnut millwork fabrication in dark workshop',
        caption: 'Custom millwork & interior framing',
      },
      {
        id: 'renovation-4',
        src: '/images/trades/painting.jpg',
        alt: 'Artisan plaster and mineral finish craftsmanship',
        caption: 'Drywall prep, Venetian plaster & final trim',
      },
    ],
  },
  hvac: {
    key: 'hvac',
    code: 'TRD-05',
    tradeCode: 'TRD-05 HVAC & CLIMATE',
    accentLabel: 'HVAC & CLIMATE',
    slug: 'hvac',
    label: 'HVAC & Climate',
    roleLabel: 'HVAC SPECIALIST',
    shortSummary: 'AC diagnostics, manifold balancing, heating & seasonal commissioning.',
    description:
      'Precision manifold calibration, split-unit servicing, furnace diagnostics, and whisper-quiet residential airflow balancing.',
    cover: '/images/trades/hvac.jpg',
    coverImage: '/images/trades/hvac.jpg',
    coverAlt: 'HVAC specialist calibrating manifold gauges on brushed steel outdoor condenser unit',
    aliases: ['hvac', 'ac', 'air conditioning', 'cooling', 'heating', 'furnace', 'ventilation', 'climate'],
    gallery: [
      {
        id: 'hvac-1',
        src: '/images/trades/hvac.jpg',
        alt: 'Technician checking brass manifold pressure gauges on HVAC condenser unit',
        caption: 'Refrigerant pressure diagnostics & unit commissioning',
      },
      {
        id: 'hvac-2',
        src: '/images/trades/plumber-work-1.jpg',
        alt: 'Copper hydronic lines and precision manifold valves',
        caption: 'Copper line-set brazing & valve inspection',
      },
      {
        id: 'hvac-3',
        src: '/images/trades/electrician-work-1.jpg',
        alt: 'Dedicated circuit panel and climate controller wiring',
        caption: 'Dedicated breaker & compressor control wiring',
      },
    ],
  },
  painting: {
    key: 'painting',
    code: 'TRD-06',
    tradeCode: 'TRD-06 PAINTING & FINISH',
    accentLabel: 'PAINTING & FINISH',
    slug: 'painting',
    label: 'Painting & Finish',
    roleLabel: 'PAINTER',
    shortSummary: 'Mineral limewash, textured plaster & razor-sharp architectural coatings.',
    description:
      'Mineral limewash, Venetian plaster, and low-VOC matte interior coatings executed with museum-grade surface masking and trim lines.',
    cover: '/images/trades/painting.jpg',
    coverImage: '/images/trades/painting.jpg',
    coverAlt: 'Master painter applying textured warm stone plaster with bristle brush and roller',
    aliases: ['painter', 'painting', 'plaster', 'limewash', 'finish', 'wall', 'paint', 'decorating'],
    gallery: [
      {
        id: 'painting-1',
        src: '/images/trades/painting.jpg',
        alt: 'Craftsman applying mineral limewash plaster onto interior wall',
        caption: 'Hand-brushed limewash & textured plaster work',
      },
      {
        id: 'painting-2',
        src: '/images/trades/painter-work-1.jpg',
        alt: 'Close-up architectural mineral wall finish and smooth trim',
        caption: 'Fine plaster surface prep & crisp cut-ins',
      },
      {
        id: 'painting-3',
        src: '/images/trades/renovation.jpg',
        alt: 'Finished modern interior walls and dark stone architecture',
        caption: 'Full-room low-VOC architectural coatings',
      },
    ],
  },
  cleaning: {
    key: 'cleaning',
    code: 'TRD-07',
    tradeCode: 'TRD-07 CLEANING & DETAIL',
    accentLabel: 'CLEANING & DETAIL',
    slug: 'cleaning',
    label: 'Cleaning & Detail',
    roleLabel: 'CLEANING PRO',
    shortSummary: 'High-heat steam detailing, natural stone care & deep home restoration.',
    description:
      'Precision steam sanitization, dark marble and stone restoration, and white-glove post-renovation deep home detailing.',
    cover: '/images/trades/cleaning.jpg',
    coverImage: '/images/trades/cleaning.jpg',
    coverAlt: 'Detailing specialist steam-cleaning a dark veined marble stone countertop',
    aliases: [
      'cleaner',
      'cleaning',
      'deep clean',
      'restoration',
      'steam',
      'detailing',
      'housekeeping',
      'sanitizing',
    ],
    gallery: [
      {
        id: 'cleaning-1',
        src: '/images/trades/cleaning.jpg',
        alt: 'Specialist steam-detailing dark veined marble island surface',
        caption: 'Precision steam detailing & marble surface care',
      },
      {
        id: 'cleaning-2',
        src: '/images/trades/cleaner-hero.jpg',
        alt: 'Restored dark stone basin and natural linen polishing cloth',
        caption: 'Natural stone sealing & delicate finish restoration',
      },
      {
        id: 'cleaning-3',
        src: '/images/trades/renovation.jpg',
        alt: 'Spotless modern kitchen island and dark architectural millwork',
        caption: 'Post-renovation & move-in deep detailing',
      },
    ],
  },
  default: {
    key: 'default',
    code: 'TRD-00',
    tradeCode: 'TRD-00 GENERAL CRAFT',
    accentLabel: 'GENERAL CRAFT',
    slug: '',
    label: 'GENERAL CRAFT',
    roleLabel: 'SPECIALIST',
    shortSummary: 'Vetted neighborhood specialists delivering upfront scope and verified work.',
    description:
      'Vetted neighborhood specialists delivering upfront scope, clean execution, and verified post-job reviews.',
    cover: '/images/trades/renovation.jpg',
    coverImage: '/images/trades/renovation.jpg',
    coverAlt: 'Architectural home craftsmanship showcase',
    aliases: ['general', 'general craft', 'home craft', 'craft'],
    gallery: [
      {
        id: 'default-1',
        src: '/images/trades/renovation.jpg',
        alt: 'Completed modern residential craftsmanship showcase',
        caption: 'Verified residential craftsmanship',
      },
      {
        id: 'default-2',
        src: '/images/trades/repairs.jpg',
        alt: 'Machined steel tools on dark slate bench',
        caption: 'Precision residential maintenance & service',
      },
      {
        id: 'default-3',
        src: '/images/trades/carpenter.jpg',
        alt: 'Artisan woodworking and interior joinery',
        caption: 'Detail-oriented home upgrades',
      },
    ],
  },
};

export const DEFAULT_TRADE_MEDIA: TradeMediaEntry = TRADE_MEDIA_REGISTRY.default;

const ORDERED_TRADES: readonly TradeMediaEntry[] = [
  TRADE_MEDIA_REGISTRY.plumbing,
  TRADE_MEDIA_REGISTRY.carpentry,
  TRADE_MEDIA_REGISTRY.electrical,
  TRADE_MEDIA_REGISTRY.renovation,
  TRADE_MEDIA_REGISTRY.hvac,
  TRADE_MEDIA_REGISTRY.painting,
  TRADE_MEDIA_REGISTRY.cleaning,
] as const;

/** All 7 core trade entries ordered TRD-01 through TRD-07. */
export const CORE_SHOWCASE_TRADES: readonly TradeMediaEntry[] = ORDERED_TRADES;

/**
 * Returns all 7 ordered trade entries (TRD-01 through TRD-07) for showcases, filters, and pickers.
 */
export function getTradeList(): readonly TradeMediaEntry[] {
  return ORDERED_TRADES;
}

export type TradeCategoryInput =
  | string
  | { slug?: string | null; name?: string | null }
  | null
  | undefined;

/**
 * Normalized case-insensitive trade media resolver returning the matched trade entry
 * or DEFAULT_TRADE_MEDIA (/images/trades/renovation.jpg, TRD-00, GENERAL CRAFT).
 */
export function getTradeMedia(tradeOrCategory?: TradeCategoryInput): TradeMediaEntry {
  const candidates: string[] = [];

  if (typeof tradeOrCategory === 'string') {
    candidates.push(tradeOrCategory);
  } else if (tradeOrCategory && typeof tradeOrCategory === 'object') {
    if (tradeOrCategory.slug) {
      candidates.push(tradeOrCategory.slug);
    }
    if (tradeOrCategory.name) {
      candidates.push(tradeOrCategory.name);
    }
  }

  for (const raw of candidates) {
    const normalized = raw.trim().toLowerCase();
    if (!normalized) {
      continue;
    }

    if (normalized in TRADE_MEDIA_REGISTRY) {
      return TRADE_MEDIA_REGISTRY[normalized as TradeMediaKey];
    }

    for (const entry of ORDERED_TRADES) {
      if (
        entry.code.toLowerCase() === normalized ||
        entry.aliases.some((alias) => normalized === alias || normalized.includes(alias))
      ) {
        return entry;
      }
    }
  }

  return DEFAULT_TRADE_MEDIA;
}

/** Backward-compatible alias for `getTradeMedia`. */
export const resolveTradeMedia = getTradeMedia;

/**
 * Safe one-shot image error handler ensuring broken-image icons never appear.
 */
export function handleImageError(event: SyntheticEvent<HTMLImageElement>): void {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied === 'true') {
    return;
  }
  img.dataset.fallbackApplied = 'true';
  img.src = DEFAULT_TRADE_MEDIA.cover;
}

/**
 * Combines any provider-added portfolio photos with graceful fallbacks from their trade's
 * curated gallery so every profile renders a complete, trade-accurate showcase.
 */
export function buildTradePortfolioPhotos(
  category: TradeCategoryInput,
  customPhotos: readonly TradeGalleryPhoto[] = []
): TradeGalleryPhoto[] {
  const trade = getTradeMedia(category);
  if (customPhotos.length === 0) {
    return [...trade.gallery];
  }

  const seen = new Set(customPhotos.map((photo) => photo.src));
  const fallbacks = trade.gallery.filter((photo) => !seen.has(photo.src));
  return [...customPhotos, ...fallbacks].slice(0, Math.max(4, customPhotos.length));
}
