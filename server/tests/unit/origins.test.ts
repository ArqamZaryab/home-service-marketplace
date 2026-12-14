import type { NextFunction, Request, Response } from 'express';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getAllowedClientOrigins, getPublicClientBaseUrl } from '../../src/config/origins';
import { csrfProtection } from '../../src/middleware/csrfProtection';
import { ForbiddenError } from '../../src/utils/errors';

describe('origins configuration for Vercel Services and local dev', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it('allows explicit CLIENT_ORIGIN when running outside Vercel', () => {
    delete process.env.VERCEL;
    delete process.env.VERCEL_URL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;

    const origins = getAllowedClientOrigins();
    expect(origins.has('http://localhost:5173')).toBe(true);
    expect(getPublicClientBaseUrl()).toBe('http://localhost:5173');
  });

  it('includes Vercel preview, branch, production, and vercel dev origins when VERCEL=1', () => {
    process.env.VERCEL = '1';
    process.env.VERCEL_URL = 'hsm-preview-abc.vercel.app';
    process.env.VERCEL_BRANCH_URL = 'hsm-git-main.vercel.app';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'hsm-app.vercel.app';

    const origins = getAllowedClientOrigins();
    expect(origins.has('https://hsm-preview-abc.vercel.app')).toBe(true);
    expect(origins.has('https://hsm-git-main.vercel.app')).toBe(true);
    expect(origins.has('https://hsm-app.vercel.app')).toBe(true);
    expect(getPublicClientBaseUrl()).toBe('https://hsm-app.vercel.app');

    // vercel dev sets localhost hostnames without scheme
    process.env.VERCEL_URL = 'localhost:3000';
    delete process.env.VERCEL_BRANCH_URL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const localOrigins = getAllowedClientOrigins();
    expect(localOrigins.has('http://localhost:3000')).toBe(true);
    expect(getPublicClientBaseUrl()).toBe('http://localhost:3000');
  });

  it('allows matching HTTPS x-forwarded-host origins on Vercel while rejecting external origins', () => {
    process.env.VERCEL = '1';

    const createReq = (origin: string, forwardedHost: string) =>
      ({
        method: 'POST',
        headers: {
          origin,
          'x-forwarded-host': forwardedHost,
          'x-requested-with': 'XMLHttpRequest',
        },
      }) as unknown as Request;

    const sameHostNext = vi.fn() as unknown as NextFunction;
    csrfProtection(
      createReq('https://custom-preview.vercel.app', 'custom-preview.vercel.app'),
      {} as Response,
      sameHostNext
    );
    expect(sameHostNext).toHaveBeenCalledWith();

    const evilNext = vi.fn() as unknown as NextFunction;
    csrfProtection(
      createReq('https://evil.example.com', 'custom-preview.vercel.app'),
      {} as Response,
      evilNext
    );
    expect(evilNext).toHaveBeenCalledWith(expect.any(ForbiddenError));
  });
});
