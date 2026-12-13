import type { Prisma } from '@prisma/client';

/**
 * Builds a substring filter compatible with SQLite Prisma queries.
 */
export function caseInsensitiveContains(value: string): Prisma.StringFilter {
  return {
    contains: value,
    mode: 'insensitive',
  };
}
