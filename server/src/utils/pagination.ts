import { z } from 'zod';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

/**
 * Creates a validated pagination query schema with a customizable default page limit (max 50).
 */
export function createPaginationQuerySchema(defaultLimit = 12) {
  return z.object({
    page: z.coerce
      .number({ invalid_type_error: 'Page must be a positive integer.' })
      .int('Page must be a whole number.')
      .min(1, 'Page must be at least 1.')
      .default(1),
    limit: z.coerce
      .number({ invalid_type_error: 'Limit must be an integer.' })
      .int('Limit must be a whole number.')
      .min(1, 'Limit must be at least 1.')
      .max(50, 'Limit must not exceed 50.')
      .default(defaultLimit),
  });
}

export const paginationQuerySchema = createPaginationQuerySchema(12);

export function getSkipTake(
  page: number,
  limit: number
): { skip: number; take: number } {
  return {
    skip: (page - 1) * limit,
    take: limit,
  };
}

export function buildPaginationMeta(
  total: number,
  page: number,
  limit: number
): PaginationMeta {
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: totalPages > 0 && page < totalPages,
    hasPrevPage: page > 1,
  };
}
