/**
 * Lightweight in-memory store syncing a signed-in Provider's active trade label
 * to the Navbar identity pill without triggering extra API calls.
 */

type Listener = (tradeLabel: string | null) => void;

const tradeByUserId = new Map<string, string>();
const listeners = new Set<Listener>();

export function setActiveProviderTrade(userId: string | null | undefined, categoryName: string | null | undefined): void {
  if (!userId) {
    return;
  }
  const clean = categoryName?.trim() || null;
  if (clean) {
    tradeByUserId.set(userId, clean);
  } else {
    tradeByUserId.delete(userId);
  }

  for (const listener of listeners) {
    listener(clean);
  }
}

export function getActiveProviderTrade(userId: string | null | undefined): string | null {
  if (!userId) {
    return null;
  }
  return tradeByUserId.get(userId) ?? null;
}

export function subscribeActiveProviderTrade(
  userId: string | null | undefined,
  listener: Listener
): () => void {
  const wrapped: Listener = () => {
    listener(getActiveProviderTrade(userId));
  };
  listeners.add(wrapped);
  return () => {
    listeners.delete(wrapped);
  };
}
