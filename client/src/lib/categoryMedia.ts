export interface CategoryMediaItem {
  slug: string;
  index: string;
  label: string;
  imageSrc: string;
  alt: string;
}

export const CATEGORY_MEDIA_LIST: readonly CategoryMediaItem[] = [
  {
    slug: 'plumbing',
    index: '01',
    label: 'PLUMBING',
    imageSrc: '/images/trade-plumbing.jpg',
    alt: 'Brushed copper and solid brass architectural plumbing fixtures on dark slate',
  },
  {
    slug: 'electrical',
    index: '02',
    label: 'ELECTRICAL',
    imageSrc: '/images/trade-electrical.jpg',
    alt: 'Knurled brushed-aluminum architectural dimmer switches beneath warm filament light',
  },
  {
    slug: 'carpentry',
    index: '03',
    label: 'CARPENTRY',
    imageSrc: '/images/trade-carpentry.jpg',
    alt: 'Artisan craftsman fitting precision dark walnut mortise-and-tenon joinery',
  },
  {
    slug: 'painting',
    index: '04',
    label: 'PAINTING',
    imageSrc: '/images/trade-painting.jpg',
    alt: 'Natural bristle artisan brush applying warm mineral limewash plaster onto architectural wall',
  },
  {
    slug: 'cleaning',
    index: '05',
    label: 'CLEANING',
    imageSrc: '/images/trade-cleaning.jpg',
    alt: 'Dark veined marble island surface and matte stone basin with natural linen cloth',
  },
  {
    slug: 'repairs',
    index: '06',
    label: 'REPAIRS',
    imageSrc: '/images/trade-repairs.jpg',
    alt: 'Precision machined steel tools and matte black architectural mortise hardware on slate workbench',
  },
] as const;

const DEFAULT_FALLBACK_MEDIA: CategoryMediaItem = {
  slug: 'home-craft',
  index: '00',
  label: 'HOME CRAFT',
  imageSrc: '/images/hero-craft.jpg',
  alt: 'Artisan craftsman inspecting architectural woodwork joinery and brass hardware',
};

const MEDIA_BY_SLUG: Record<string, CategoryMediaItem> = Object.fromEntries(
  CATEGORY_MEDIA_LIST.map((item) => [item.slug, item])
);

/**
 * Resolves monochrome-ready editorial media metadata for a home service category slug or name.
 */
export function getCategoryMedia(category: string): CategoryMediaItem {
  const normalized = category.trim().toLowerCase();
  if (MEDIA_BY_SLUG[normalized]) {
    return MEDIA_BY_SLUG[normalized];
  }

  for (const item of CATEGORY_MEDIA_LIST) {
    if (normalized.includes(item.slug)) {
      return item;
    }
  }

  return DEFAULT_FALLBACK_MEDIA;
}
