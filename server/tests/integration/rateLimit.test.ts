import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../../src/app';
import {
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
} from '../helpers/testAuth';
import { createTestPrismaClient, ensureTestDatabaseSchema } from '../helpers/testDb';

describe('Auth Rate Limiting Integration', () => {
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

  afterAll(async () => {
    await db.$disconnect();
  });

  it('enforces strict 10 req/15min limit on POST /api/v1/auth/login when enabled and returns standard 429 JSON', async () => {
    for (let i = 0; i < 10; i++) {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
        .set('x-test-rate-limit', 'true')
        .send({
          email: 'nobody@example.com',
          password: 'WrongPassword123',
        });
      expect(res.status).toBe(401);
    }

    const throttledRes = await request(app)
      .post('/api/v1/auth/login')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .set('x-test-rate-limit', 'true')
      .send({
        email: 'nobody@example.com',
        password: 'WrongPassword123',
      });

    expect(throttledRes.status).toBe(429);
    expect(throttledRes.body).toEqual({
      success: false,
      message: 'Too many requests. Please try again later.',
      data: null,
    });
  });
});
