import { describe, expect, it } from 'vitest';
import { signAccessToken, verifyAccessToken } from '../../src/utils/jwt';

describe('JWT Token Utilities', () => {
  it('signs and verifies a valid access token payload including tokenVersion', () => {
    const token = signAccessToken({
      sub: 'user_123',
      role: 'CUSTOMER',
      email: 'alice@example.com',
      tokenVersion: 0,
    });

    const decoded = verifyAccessToken(token);
    expect(decoded).toEqual({
      sub: 'user_123',
      role: 'CUSTOMER',
      email: 'alice@example.com',
      tokenVersion: 0,
    });
  });

  it('throws on tampered or malformed tokens', () => {
    const token = signAccessToken({
      sub: 'user_123',
      role: 'PROVIDER',
      email: 'bob@example.com',
      tokenVersion: 1,
    });

    expect(() => verifyAccessToken(`${token}tampered`)).toThrow();
    expect(() => verifyAccessToken('not.a.jwt')).toThrow();
  });
});
