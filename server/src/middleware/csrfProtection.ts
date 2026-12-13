import type { NextFunction, Request, Response } from 'express';
import { getAllowedClientOrigins } from '../config/origins';
import { ForbiddenError } from '../utils/errors';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function getFirstHeaderValue(value: string | string[] | undefined): string | undefined {
  if (typeof value === 'string') {
    return value;
  }
  if (Array.isArray(value) && typeof value[0] === 'string') {
    return value[0];
  }
  return undefined;
}

/**
 * Enforces same-origin validation and a custom XMLHttpRequest header on state-changing API requests.
 */
export function csrfProtection(req: Request, _res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const allowedOrigins = getAllowedClientOrigins();
  const originHeader = getFirstHeaderValue(req.headers.origin)?.trim();

  if (originHeader) {
    if (!allowedOrigins.has(originHeader)) {
      next(new ForbiddenError('Invalid request origin.'));
      return;
    }
  } else {
    const refererHeader = getFirstHeaderValue(req.headers.referer)?.trim();
    if (refererHeader) {
      try {
        const refererOrigin = new URL(refererHeader).origin;
        if (!allowedOrigins.has(refererOrigin)) {
          next(new ForbiddenError('Invalid request origin.'));
          return;
        }
      } catch {
        next(new ForbiddenError('Invalid request origin.'));
        return;
      }
    }
  }

  const requestedWith = getFirstHeaderValue(req.headers['x-requested-with']);
  if (requestedWith !== 'XMLHttpRequest') {
    next(new ForbiddenError('Missing required CSRF header.'));
    return;
  }

  next();
}
