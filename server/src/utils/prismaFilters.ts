import type { Prisma } from '@prisma/client';

/**
 * Builds a case-insensitive substring filter for PostgreSQL queries.
 */
export function caseInsensitiveContains(value: string): Prisma.StringFilter {
  return {
    contains: value,
    mode: 'insensitive' as const,
  };
}
