import type { CookieOptions, Response } from 'express';
import { env } from '../config/env';

export const AUTH_COOKIE_NAME = 'hsm_access_token';
const DEFAULT_AUTH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const DURATION_MULTIPLIERS_MS: Record<string, number> = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

/**
 * Parses a duration string like "7d", "12h", "30m", or "60s" into milliseconds.
 * Falls back safely to 7 days when unrecognized.
 */
export function parseDurationToMs(expiresIn: string): number {
  const match = /^(\d+)\s*([smhd])$/i.exec(expiresIn.trim());
  if (!match) {
    return DEFAULT_AUTH_COOKIE_MAX_AGE_MS;
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multiplier = DURATION_MULTIPLIERS_MS[unit];

  if (!Number.isFinite(amount) || amount <= 0 || !multiplier) {
    return DEFAULT_AUTH_COOKIE_MAX_AGE_MS;
  }

  return amount * multiplier;
}

/**
 * Base cookie options shared between setAuthCookie and clearAuthCookie.
 */
export function getAuthCookieBaseOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: env.NODE_ENV === 'production',
    path: '/',
  };
}

/**
 * Attaches the HttpOnly JWT session cookie aligned with JWT expiration.
 */
export function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getAuthCookieBaseOptions(),
    maxAge: parseDurationToMs(env.JWT_EXPIRES_IN),
  });
}

/**
 * Clears the HttpOnly JWT session cookie using matching attributes.
 */
export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, getAuthCookieBaseOptions());
}
