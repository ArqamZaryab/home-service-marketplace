import crypto from 'node:crypto';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../src/app';
import { ServiceUnavailableError } from '../../src/utils/errors';
import { mailer } from '../../src/utils/mailer';
import {
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
  extractAuthCookie,
  findAuthSetCookieHeader,
} from '../helpers/testAuth';
import { createTestPrismaClient, ensureTestDatabaseSchema } from '../helpers/testDb';

describe('Forgot Password & Reset Password API Integration', () => {
  const db = createTestPrismaClient();

  beforeAll(() => {
    ensureTestDatabaseSchema();
  });

  beforeEach(async () => {
    await db.passwordResetToken.deleteMany();
    await db.review.deleteMany();
    await db.serviceRequest.deleteMany();
    await db.providerProfile.deleteMany();
    await db.user.deleteMany();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    await db.$disconnect();
  });

  it('returns identical responses for registered and unregistered emails and hashes stored tokens', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Alice Customer',
        email: 'alice@example.com',
        password: 'OldPassword123',
        role: 'CUSTOMER',
      });

    const sendSpy = vi
      .spyOn(mailer, 'sendPasswordResetEmail')
      .mockResolvedValue(undefined);

    const unregisteredRes = await request(app)
      .post('/api/v1/auth/forgot-password')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ email: 'nobody@example.com' });

    expect(unregisteredRes.status).toBe(200);
    expect(sendSpy).not.toHaveBeenCalled();

    const registeredRes = await request(app)
      .post('/api/v1/auth/forgot-password')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ email: 'ALICE@example.com' });

    expect(registeredRes.status).toBe(200);
    expect(registeredRes.body).toEqual(unregisteredRes.body);
    expect(registeredRes.body.data).toBeNull();
    expect(sendSpy).toHaveBeenCalledTimes(1);

    const sentPayload = sendSpy.mock.calls[0][0];
    const url = new URL(sentPayload.resetUrl);
    const rawToken = url.searchParams.get('token');
    expect(rawToken).toBeTruthy();
    expect(sentPayload.expiresInMinutes).toBe(30);

    // Raw token must never be stored in DB; only SHA-256 hash is stored
    const expectedHash = crypto
      .createHash('sha256')
      .update(rawToken as string)
      .digest('hex');

    const storedTokens = await db.passwordResetToken.findMany();
    expect(storedTokens).toHaveLength(1);
    expect(storedTokens[0].tokenHash).toBe(expectedHash);
    expect(storedTokens[0].tokenHash).not.toBe(rawToken);
    expect(storedTokens[0].usedAt).toBeNull();
  });

  it('resets password securely, invalidates old password, revokes pre-reset JWTs, and rejects token reuse', async () => {
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Alice Customer',
        email: 'alice@example.com',
        password: 'OldPassword123',
        role: 'CUSTOMER',
      });
    const preResetCookie = extractAuthCookie(regRes);

    const sendSpy = vi
      .spyOn(mailer, 'sendPasswordResetEmail')
      .mockResolvedValue(undefined);

    await request(app)
      .post('/api/v1/auth/forgot-password')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ email: 'alice@example.com' });

    const rawToken = new URL(sendSpy.mock.calls[0][0].resetUrl).searchParams.get(
      'token'
    ) as string;

    const resetRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .set('Cookie', preResetCookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        token: rawToken,
        newPassword: 'NewPassword456',
      });

    expect(resetRes.status).toBe(200);
    expect(resetRes.body.success).toBe(true);
    const clearedCookie = findAuthSetCookieHeader(resetRes);
    expect(clearedCookie).toBeDefined();
    expect(clearedCookie).toMatch(/Max-Age=0|Expires=Thu, 01 Jan 1970/i);

    // Pre-reset cookie JWT must be rejected with 401
    const preResetMeRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', preResetCookie);
    expect(preResetMeRes.status).toBe(401);

    // Old password no longer works
    const oldLoginRes = await request(app)
      .post('/api/v1/auth/login')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        email: 'alice@example.com',
        password: 'OldPassword123',
      });
    expect(oldLoginRes.status).toBe(401);

    // New password works
    const newLoginRes = await request(app)
      .post('/api/v1/auth/login')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        email: 'alice@example.com',
        password: 'NewPassword456',
      });
    expect(newLoginRes.status).toBe(200);

    // Single-use: reusing token fails with 400
    const reuseRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        token: rawToken,
        newPassword: 'AnotherPassword789',
      });
    expect(reuseRes.status).toBe(400);
  });

  it('rejects expired reset tokens and supersedes older tokens on new request', async () => {
    const reg = await request(app)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Alice Customer',
        email: 'alice@example.com',
        password: 'OldPassword123',
        role: 'CUSTOMER',
      });
    const userId = reg.body.data.user.id as string;

    const sendSpy = vi
      .spyOn(mailer, 'sendPasswordResetEmail')
      .mockResolvedValue(undefined);

    // Issue first token then expire it manually in DB
    await request(app)
      .post('/api/v1/auth/forgot-password')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ email: 'alice@example.com' });
    const firstToken = new URL(sendSpy.mock.calls[0][0].resetUrl).searchParams.get(
      'token'
    ) as string;

    await db.passwordResetToken.updateMany({
      where: { userId },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    const expiredRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        token: firstToken,
        newPassword: 'NewPassword456',
      });
    expect(expiredRes.status).toBe(400);

    // Issue second token -> first token is deleted/superseded
    await request(app)
      .post('/api/v1/auth/forgot-password')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ email: 'alice@example.com' });
    const tokens = await db.passwordResetToken.findMany({ where: { userId } });
    expect(tokens).toHaveLength(1);
  });

  it('handles email configuration/delivery failure securely without exposing internals, tokens, or enumeration signals', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Alice Customer',
        email: 'alice@example.com',
        password: 'OldPassword123',
        role: 'CUSTOMER',
      });

    // Missing email configuration throws 503 upfront without leaking env var names or file paths
    vi.spyOn(mailer, 'assertConfigured').mockImplementationOnce(() => {
      throw new ServiceUnavailableError(
        'Password reset is currently unavailable. Please contact support.'
      );
    });
    const unconfiguredRes = await request(app)
      .post('/api/v1/auth/forgot-password')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ email: 'alice@example.com' });
    expect(unconfiguredRes.status).toBe(503);
    expect(JSON.stringify(unconfiguredRes.body)).not.toContain('RESEND_API_KEY');
    expect(JSON.stringify(unconfiguredRes.body)).not.toContain('.env');

    // Async delivery failure returns identical 200 without enumeration and cleans up dangling token
    vi.spyOn(mailer, 'assertConfigured').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(mailer, 'sendPasswordResetEmail').mockRejectedValueOnce(
      new ServiceUnavailableError(
        'Unable to send password reset email right now. Please try again later.'
      )
    );

    const failedRes = await request(app)
      .post('/api/v1/auth/forgot-password')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ email: 'alice@example.com' });

    expect(failedRes.status).toBe(200);
    expect(failedRes.body.success).toBe(true);
    expect(JSON.stringify(failedRes.body)).not.toContain('token=');

    // Dangling token must have been cleaned up after async email failure
    await vi.waitFor(
      async () => {
        const remainingTokens = await db.passwordResetToken.findMany();
        expect(remainingTokens).toHaveLength(0);
      },
      { timeout: 10000, interval: 100 }
    );
  });
});
