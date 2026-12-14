import { describe, expect, it } from 'vitest';
import { parseEnv } from '../../src/config/env';

const VALID_BASE_ENV: NodeJS.ProcessEnv = {
  NODE_ENV: 'development',
  PORT: '5000',
  DATABASE_URL: 'file:./dev.db',
  CLIENT_ORIGIN: 'http://localhost:5173',
  JWT_SECRET: 'a-very-strong-random-jwt-secret-at-least-32-chars',
};

describe('Environment Configuration Validation (M6 Batch 4)', () => {
  it('rejects JWT_SECRET shorter than 32 characters', () => {
    expect(() =>
      parseEnv({
        ...VALID_BASE_ENV,
        JWT_SECRET: 'short-secret-under-32-chars',
      })
    ).toThrow(/at least 32 characters/i);
  });

  it('defaults LOG_LEVEL to silent in test and info in development/production', () => {
    const testEnv = parseEnv({ ...VALID_BASE_ENV, NODE_ENV: 'test' });
    expect(testEnv.LOG_LEVEL).toBe('silent');

    const devEnv = parseEnv({ ...VALID_BASE_ENV, NODE_ENV: 'development' });
    expect(devEnv.LOG_LEVEL).toBe('info');
  });

  it('rejects placeholder JWT_SECRET values when NODE_ENV=production', () => {
    const placeholders = [
      'change-me-super-long-production-secret-key',
      'my-super-long-dev-secret-string-for-testing',
      'your-secret-key-with-more-than-32-characters',
      'example-jwt-secret-string-longer-than-32-chars',
    ];

    for (const secret of placeholders) {
      expect(() =>
        parseEnv({
          ...VALID_BASE_ENV,
          NODE_ENV: 'production',
          JWT_SECRET: secret,
          RESEND_API_KEY: 're_live_1234567890',
          EMAIL_FROM: 'noreply@example.com',
        })
      ).toThrow(/placeholder|example/i);
    }
  });

  it('allows omitting RESEND_API_KEY and EMAIL_FROM in all environments (forgot-password returns 503 until configured)', () => {
    expect(() => parseEnv({ ...VALID_BASE_ENV, NODE_ENV: 'development' })).not.toThrow();
    expect(() => parseEnv({ ...VALID_BASE_ENV, NODE_ENV: 'test' })).not.toThrow();
    expect(() =>
      parseEnv({
        ...VALID_BASE_ENV,
        NODE_ENV: 'production',
      })
    ).not.toThrow();
    expect(() =>
      parseEnv({
        ...VALID_BASE_ENV,
        NODE_ENV: 'production',
        RESEND_API_KEY: 're_live_1234567890',
        EMAIL_FROM: 'noreply@example.com',
      })
    ).not.toThrow();
  });

  it('rejects wildcard CLIENT_ORIGIN="*"', () => {
    expect(() =>
      parseEnv({
        ...VALID_BASE_ENV,
        CLIENT_ORIGIN: '*',
      })
    ).toThrow(/wildcard/i);
  });

  it('resolves Vercel Storage Postgres environment fallbacks cleanly (Prisma Postgres & Supabase)', () => {
    const prismaPostgresEnv = parseEnv({
      ...VALID_BASE_ENV,
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://user:pass@db.prisma.io:5432/postgres?sslmode=require',
      DATABASE_URL_POOLED: 'prisma+postgres://accelerate.prisma-data.net/?api_key=abc',
    });

    expect(prismaPostgresEnv.DATABASE_URL).toBe(
      'prisma+postgres://accelerate.prisma-data.net/?api_key=abc'
    );
    expect(prismaPostgresEnv.DIRECT_URL).toBe(
      'postgresql://user:pass@db.prisma.io:5432/postgres?sslmode=require'
    );

    const { DATABASE_URL: _removed, ...envWithoutDatabaseUrl } = VALID_BASE_ENV;

    const supabasePrismaEnv = parseEnv({
      ...envWithoutDatabaseUrl,
      NODE_ENV: 'production',
      POSTGRES_PRISMA_URL: 'postgresql://postgres:pass@aws-pooler.supabase.com:6543/postgres?pgbouncer=true',
      POSTGRES_URL_NON_POOLING: 'postgresql://postgres:pass@aws-db.supabase.com:5432/postgres',
    });

    expect(supabasePrismaEnv.DATABASE_URL).toContain('pgbouncer=true');
    expect(supabasePrismaEnv.DIRECT_URL).toContain(':5432/postgres');

    const supabasePostgresUrlOnlyEnv = parseEnv({
      ...envWithoutDatabaseUrl,
      NODE_ENV: 'production',
      POSTGRES_URL: 'postgresql://postgres:pass@aws-pooler.supabase.com:6543/postgres',
    });

    expect(supabasePostgresUrlOnlyEnv.DATABASE_URL).toContain('aws-pooler.supabase.com');

    const prismaAccelerateEnv = parseEnv({
      ...envWithoutDatabaseUrl,
      NODE_ENV: 'production',
      PRISMA_DATABASE_URL: 'prisma+postgres://accelerate.prisma-data.net/?api_key=xyz',
    });

    expect(prismaAccelerateEnv.DATABASE_URL).toContain('accelerate.prisma-data.net');

    const prefixedEnv = parseEnv({
      ...envWithoutDatabaseUrl,
      NODE_ENV: 'production',
      PORT: '',
      CLIENT_ORIGIN: '',
      JWT_EXPIRES_IN: '',
      HOME_SERVICE_DB_DATABASE_URL: 'postgresql://user:pass@db.prisma.io:5432/postgres',
    });

    expect(prefixedEnv.PORT).toBe(5000);
    expect(prefixedEnv.CLIENT_ORIGIN).toBe('http://localhost:5173');
    expect(prefixedEnv.JWT_EXPIRES_IN).toBe('7d');
    expect(prefixedEnv.DATABASE_URL).toBe('postgresql://user:pass@db.prisma.io:5432/postgres');
  });

  it('fails clearly when no supported database environment variable is set', () => {
    const { DATABASE_URL: _removed, ...envWithoutDatabaseUrl } = VALID_BASE_ENV;
    expect(() => parseEnv(envWithoutDatabaseUrl)).toThrow(/DATABASE_URL|POSTGRES_URL/i);
  });
});
