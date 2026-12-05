import { describe, expect, it } from 'vitest';
import {
  buildPaginationMeta,
  createPaginationQuerySchema,
  getSkipTake,
} from '../../src/utils/pagination';
import { caseInsensitiveContains } from '../../src/utils/prismaFilters';

describe('Pagination & PostgreSQL Filter Utilities', () => {

  it('builds consistent pagination metadata and skip/take offsets', () => {
    expect(getSkipTake(1, 12)).toEqual({ skip: 0, take: 12 });
    expect(getSkipTake(3, 10)).toEqual({ skip: 20, take: 10 });

    expect(buildPaginationMeta(0, 1, 10)).toEqual({
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPrevPage: false,
    });

    expect(buildPaginationMeta(5, 2, 2)).toEqual({
      page: 2,
      limit: 2,
      total: 5,
      totalPages: 3,
      hasNextPage: true,
      hasPrevPage: true,
    });

    expect(buildPaginationMeta(5, 3, 2)).toEqual({
      page: 3,
      limit: 2,
      total: 5,
      totalPages: 3,
      hasNextPage: false,
      hasPrevPage: true,
    });
  });

  it('validates page and limit bounds cleanly in paginationQuerySchema', () => {
    const schema = createPaginationQuerySchema(12);

    expect(schema.parse({})).toEqual({ page: 1, limit: 12 });
    expect(schema.parse({ page: '2', limit: '50' })).toEqual({ page: 2, limit: 50 });

    expect(schema.safeParse({ page: '0' }).success).toBe(false);
    expect(schema.safeParse({ limit: '0' }).success).toBe(false);
    expect(schema.safeParse({ limit: '51' }).success).toBe(false);
    expect(schema.safeParse({ limit: '100' }).success).toBe(false);
  });

  it('builds case-insensitive substring filters with PostgreSQL insensitive mode', () => {
    expect(caseInsensitiveContains('dha')).toEqual({
      contains: 'dha',
      mode: 'insensitive',
    });

    expect(caseInsensitiveContains('plumbing')).toEqual({
      contains: 'plumbing',
      mode: 'insensitive',
    });
  });
});
