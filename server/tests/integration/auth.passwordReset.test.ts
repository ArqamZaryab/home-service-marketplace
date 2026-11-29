import crypto from 'node:crypto';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { ServiceUnavailableError } from '../../src/utils/errors';
import { mailer } from '../../src/utils/mailer';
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
    await prisma.$disconnect();
  });

  it('returns identical responses for registered and unregistered emails and hashes stored tokens', async () => {
    await request(app).post('/api/v1/auth/register').send({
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
      .send({ email: 'nobody@example.com' });

    expect(unregisteredRes.status).toBe(200);
    expect(sendSpy).not.toHaveBeenCalled();

    const registeredRes = await request(app)
      .post('/api/v1/auth/forgot-password')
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

  it('resets password securely, invalidates old password, and rejects token reuse', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Alice Customer',
      email: 'alice@example.com',
      password: 'OldPassword123',
      role: 'CUSTOMER',
    });

    const sendSpy = vi
      .spyOn(mailer, 'sendPasswordResetEmail')
      .mockResolvedValue(undefined);

    await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'alice@example.com' });

    const rawToken = new URL(sendSpy.mock.calls[0][0].resetUrl).searchParams.get(
      'token'
    ) as string;

    const resetRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({
        token: rawToken,
        newPassword: 'NewPassword456',
      });

    expect(resetRes.status).toBe(200);
    expect(resetRes.body.success).toBe(true);

    // Old password no longer works
    const oldLoginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'alice@example.com',
      password: 'OldPassword123',
    });
    expect(oldLoginRes.status).toBe(401);

    // New password works
    const newLoginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'alice@example.com',
      password: 'NewPassword456',
    });
    expect(newLoginRes.status).toBe(200);

    // Single-use: reusing token fails with 400
    const reuseRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({
        token: rawToken,
        newPassword: 'AnotherPassword789',
      });
    expect(reuseRes.status).toBe(400);
  });

  it('rejects expired reset tokens and supersedes older tokens on new request', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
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
      .send({
        token: firstToken,
        newPassword: 'NewPassword456',
      });
    expect(expiredRes.status).toBe(400);

    // Issue second token -> first token is deleted/superseded
    await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'alice@example.com' });
    const tokens = await db.passwordResetToken.findMany({ where: { userId } });
    expect(tokens).toHaveLength(1);
  });

  it('handles email configuration/delivery failure securely without exposing tokens or claiming success', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Alice Customer',
      email: 'alice@example.com',
      password: 'OldPassword123',
      role: 'CUSTOMER',
    });

    vi.spyOn(mailer, 'assertConfigured').mockImplementation(() => undefined);
    vi.spyOn(mailer, 'sendPasswordResetEmail').mockRejectedValueOnce(
      new ServiceUnavailableError(
        'Unable to send password reset email right now. Please try again later.'
      )
    );

    const failedRes = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'alice@example.com' });

    expect(failedRes.status).toBe(503);
    expect(failedRes.body.success).toBe(false);
    expect(JSON.stringify(failedRes.body)).not.toContain('token=');

    // Dangling token must have been cleaned up after failed email send
    const remainingTokens = await db.passwordResetToken.findMany();
    expect(remainingTokens).toHaveLength(0);
  });
});
