import type { UserRole } from '@prisma/client';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  email: string;
  tokenVersion: number;
}

export function signAccessToken(payload: AccessTokenPayload): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET);

  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof decoded.sub !== 'string' ||
    typeof decoded.role !== 'string' ||
    typeof decoded.email !== 'string' ||
    typeof decoded.tokenVersion !== 'number' ||
    !Number.isInteger(decoded.tokenVersion)
  ) {
    throw new Error('Invalid token payload.');
  }

  return {
    sub: decoded.sub,
    role: decoded.role as UserRole,
    email: decoded.email,
    tokenVersion: decoded.tokenVersion,
  };
}
