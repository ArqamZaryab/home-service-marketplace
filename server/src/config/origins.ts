import { env } from './env';

function normalizeOrigin(rawUrl: string | undefined): string | null {
  if (!rawUrl) {
    return null;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  try {
    if (/^https?:\/\//i.test(trimmed)) {
      return new URL(trimmed).origin;
    }

    const protocol =
      trimmed.startsWith('localhost') || trimmed.startsWith('127.0.0.1')
        ? 'http'
        : 'https';
    return new URL(`${protocol}://${trimmed}`).origin;
  } catch {
    return null;
  }
}

/**
 * Computes the strict set of trusted browser origins allowed for CORS & CSRF checks,
 * automatically supporting same-origin Vercel deployments (`VERCEL_URL` / `VERCEL_PROJECT_PRODUCTION_URL`)
 * and `vercel dev` alongside configured `CLIENT_ORIGIN`.
 */
export function getAllowedClientOrigins(): Set<string> {
  const origins = new Set<string>();

  for (const entry of env.CLIENT_ORIGIN.split(',')) {
    const normalized = normalizeOrigin(entry);
    if (normalized) {
      origins.add(normalized);
    }
  }

  if (process.env.VERCEL === '1') {
    for (const vercelHost of [
      process.env.VERCEL_URL,
      process.env.VERCEL_BRANCH_URL,
      process.env.VERCEL_PROJECT_PRODUCTION_URL,
    ]) {
      const normalized = normalizeOrigin(vercelHost);
      if (normalized) {
        origins.add(normalized);
      }
    }
  }

  return origins;
}

/**
 * Resolves the public frontend origin used to build user-facing links (e.g., password reset emails).
 */
export function getPublicClientBaseUrl(): string {
  const primaryOrigin = env.CLIENT_ORIGIN.split(',')[0]?.trim();
  const isDefaultLocalhost =
    !primaryOrigin || primaryOrigin === 'http://localhost:5173';

  if (process.env.VERCEL === '1' && isDefaultLocalhost) {
    const vercelUrl = normalizeOrigin(
      process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
    );
    if (vercelUrl) {
      return vercelUrl;
    }
  }

  return (primaryOrigin || env.CLIENT_ORIGIN).replace(/\/$/, '');
}
