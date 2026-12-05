import type { Request, Response } from 'express';
import rateLimit, { type RateLimitRequestHandler } from 'express-rate-limit';
import { env } from '../config/env';

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

function shouldSkipRateLimit(req: Request): boolean {
  if (env.NODE_ENV !== 'test') {
    return false;
  }

  return (
    req.headers['x-test-rate-limit'] !== 'true' &&
    process.env.ENABLE_TEST_RATE_LIMIT !== '1'
  );
}

function handleRateLimitExceeded(_req: Request, res: Response): void {
  res.status(429).json({
    success: false,
    message: 'Too many requests. Please try again later.',
    data: null,
  });
}

function createAuthRateLimiter(limit: number): RateLimitRequestHandler {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES_MS,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    skip: shouldSkipRateLimit,
    handler: handleRateLimitExceeded,
  });
}

/**
 * Strict limiter for high-abuse auth routes (POST /login, POST /forgot-password):
 * 10 requests per 15 minutes per IP.
 */
export const strictAuthRateLimiter = createAuthRateLimiter(10);

/**
 * Moderate limiter for account/reset submission routes (POST /register, POST /reset-password):
 * 20 requests per 15 minutes per IP.
 */
export const moderateAuthRateLimiter = createAuthRateLimiter(20);
