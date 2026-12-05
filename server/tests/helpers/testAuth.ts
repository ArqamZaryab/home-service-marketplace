import type { Response } from 'supertest';
import { AUTH_COOKIE_NAME } from '../../src/utils/authCookie';

export const CSRF_HEADER_NAME = 'X-Requested-With';
export const CSRF_HEADER_VALUE = 'XMLHttpRequest';

export function getSetCookieHeaders(res: Response): string[] {
  const header = res.headers['set-cookie'];
  if (!header) {
    return [];
  }
  return Array.isArray(header) ? header : [header];
}

export function findAuthSetCookieHeader(res: Response): string | undefined {
  return getSetCookieHeaders(res).find((entry) =>
    entry.startsWith(`${AUTH_COOKIE_NAME}=`)
  );
}

export function extractAuthCookie(res: Response): string {
  const cookieHeader = findAuthSetCookieHeader(res);
  if (!cookieHeader) {
    throw new Error(`Expected ${AUTH_COOKIE_NAME} Set-Cookie header in response.`);
  }
  return cookieHeader.split(';')[0];
}
