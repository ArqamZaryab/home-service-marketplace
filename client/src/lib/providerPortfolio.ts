import type { TradeGalleryPhoto } from '../config/tradeMedia';

const STORAGE_PREFIX = 'hsm_provider_portfolio_v1:';
export const PORTFOLIO_UPDATED_EVENT = 'hsm:provider-portfolio-updated';

function getStorageKey(providerKey: string): string {
  return `${STORAGE_PREFIX}${providerKey}`;
}

export function loadProviderPortfolioPhotos(providerKey: string | null | undefined): TradeGalleryPhoto[] {
  if (!providerKey || typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(getStorageKey(providerKey));
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is TradeGalleryPhoto =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as TradeGalleryPhoto).id === 'string' &&
        typeof (item as TradeGalleryPhoto).src === 'string' &&
        typeof (item as TradeGalleryPhoto).caption === 'string'
    );
  } catch {
    return [];
  }
}

export function saveProviderPortfolioPhotos(
  providerKey: string,
  photos: readonly TradeGalleryPhoto[]
): void {
  if (!providerKey || typeof window === 'undefined') {
    return;
  }

  try {
    const normalized = photos.slice(0, 8).map((photo) => ({
      ...photo,
      isCustom: true,
    }));
    window.localStorage.setItem(getStorageKey(providerKey), JSON.stringify(normalized));
    window.dispatchEvent(
      new CustomEvent(PORTFOLIO_UPDATED_EVENT, {
        detail: { providerKey, photos: normalized },
      })
    );
  } catch {
    // Ignore storage quota errors cleanly so core profile forms remain usable.
  }
}

export function subscribeProviderPortfolio(
  providerKey: string | null | undefined,
  onChange: (photos: TradeGalleryPhoto[]) => void
): () => void {
  if (!providerKey || typeof window === 'undefined') {
    return () => undefined;
  }

  const handler = (event: Event) => {
    const detail = (event as CustomEvent<{ providerKey?: string; photos?: TradeGalleryPhoto[] }>)
      .detail;
    if (detail?.providerKey === providerKey && Array.isArray(detail.photos)) {
      onChange(detail.photos);
    }
  };

  window.addEventListener(PORTFOLIO_UPDATED_EVENT, handler);
  return () => window.removeEventListener(PORTFOLIO_UPDATED_EVENT, handler);
}
