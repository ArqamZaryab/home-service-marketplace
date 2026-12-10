import { describe, expect, it } from 'vitest';
import { withPostgresConnectionTimeouts } from '../../src/utils/databaseUrl';

describe('withPostgresConnectionTimeouts', () => {
  it('adds default connect_timeout and pool_timeout to Neon PostgreSQL URLs', () => {
    const raw =
      'postgresql://user:pass@ep-demo-pooler.eu-west-2.aws.neon.tech/neondb?sslmode=require';
    const result = withPostgresConnectionTimeouts(raw);
    const parsed = new URL(result);

    expect(parsed.searchParams.get('sslmode')).toBe('require');
    expect(parsed.searchParams.get('connect_timeout')).toBe('30');
    expect(parsed.searchParams.get('pool_timeout')).toBe('30');
  });

  it('preserves caller-supplied timeout values and leaves non-postgres URLs untouched', () => {
    const custom =
      'postgres://user:pass@localhost:5432/app?connect_timeout=10&pool_timeout=15';
    const parsed = new URL(withPostgresConnectionTimeouts(custom));
    expect(parsed.searchParams.get('connect_timeout')).toBe('10');
    expect(parsed.searchParams.get('pool_timeout')).toBe('15');

    expect(withPostgresConnectionTimeouts('file:./dev.db')).toBe('file:./dev.db');
  });
});
