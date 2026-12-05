import type { NextFunction, Request, Response } from 'express';
import { authService } from '../modules/auth/auth.service';
import { AUTH_COOKIE_NAME } from '../utils/authCookie';
import { UnauthorizedError } from '../utils/errors';
import { verifyAccessToken } from '../utils/jwt';

/**
 * Verifies the HttpOnly JWT session cookie and attaches the active authenticated user to req.user.
 */
export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawCookie: unknown = req.cookies?.[AUTH_COOKIE_NAME];
    const token = typeof rawCookie === 'string' ? rawCookie.trim() : '';

    if (!token) {
      throw new UnauthorizedError('Authentication token is missing.');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new UnauthorizedError('Invalid or expired authentication token.');
    }

    const user = await authService.verifySessionUser(payload.sub, payload.tokenVersion);
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      accountStatus: user.accountStatus,
    };

    next();
  } catch (error) {
    next(error);
  }
}
