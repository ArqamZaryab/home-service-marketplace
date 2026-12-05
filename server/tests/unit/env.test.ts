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

  it('requires RESEND_API_KEY and EMAIL_FROM in production while allowing omission in development and test', () => {
    expect(() => parseEnv({ ...VALID_BASE_ENV, NODE_ENV: 'development' })).not.toThrow();
    expect(() => parseEnv({ ...VALID_BASE_ENV, NODE_ENV: 'test' })).not.toThrow();

    expect(() =>
      parseEnv({
        ...VALID_BASE_ENV,
        NODE_ENV: 'production',
        EMAIL_FROM: 'noreply@example.com',
      })
    ).toThrow(/RESEND_API_KEY/i);

    expect(() =>
      parseEnv({
        ...VALID_BASE_ENV,
        NODE_ENV: 'production',
        RESEND_API_KEY: 're_live_1234567890',
      })
    ).toThrow(/EMAIL_FROM/i);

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

  it('requires DIRECT_URL in production when DATABASE_URL uses a Neon pooler endpoint', () => {
    expect(() =>
      parseEnv({
        ...VALID_BASE_ENV,
        NODE_ENV: 'production',
        DATABASE_URL:
          'postgresql://user:pass@ep-cool-mode-123456-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require',
        RESEND_API_KEY: 're_live_1234567890',
        EMAIL_FROM: 'noreply@example.com',
      })
    ).toThrow(/DIRECT_URL/i);

    const validPooledEnv = parseEnv({
      ...VALID_BASE_ENV,
      NODE_ENV: 'production',
      DATABASE_URL:
        'postgresql://user:pass@ep-cool-mode-123456-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require',
      DIRECT_URL:
        'postgresql://user:pass@ep-cool-mode-123456.us-east-2.aws.neon.tech/neondb?sslmode=require',
      RESEND_API_KEY: 're_live_1234567890',
      EMAIL_FROM: 'noreply@example.com',
    });

    expect(validPooledEnv.DIRECT_URL).toContain('ep-cool-mode-123456.');
  });
});
