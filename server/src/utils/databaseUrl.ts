/**
 * Ensures PostgreSQL connection strings provide enough headroom for serverless
 * cold-starts (such as Neon auto-suspend wake-up) instead of timing out at
 * Prisma's 5-second default connect_timeout.
 */
export function withPostgresConnectionTimeouts(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('postgres://') && !trimmed.startsWith('postgresql://')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (!parsed.searchParams.has('connect_timeout')) {
      parsed.searchParams.set('connect_timeout', '30');
    }
    if (!parsed.searchParams.has('pool_timeout')) {
      parsed.searchParams.set('pool_timeout', '30');
    }
    return parsed.toString();
  } catch {
    return trimmed;
  }
}
