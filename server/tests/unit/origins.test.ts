import { afterEach, describe, expect, it, vi } from 'vitest';
import { getAllowedClientOrigins, getPublicClientBaseUrl } from '../../src/config/origins';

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
});
