import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { authenticate } from '../../src/middleware/authenticate';
import { requireRole } from '../../src/middleware/requireRole';
import { signAccessToken } from '../../src/utils/jwt';
import { sendSuccess } from '../../src/utils/response';
import {
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
  extractAuthCookie,
  findAuthSetCookieHeader,
} from '../helpers/testAuth';
import { createTestPrismaClient, ensureTestDatabaseSchema } from '../helpers/testDb';

const testApp = createApp((app) => {
  app.get(
    '/api/v1/test-provider-only',
    authenticate,
    requireRole('PROVIDER'),
    (req, res) => {
      sendSuccess(res, { role: req.user?.role }, 'Provider access granted.');
    }
  );
});

describe('Auth & RBAC API Integration', () => {
  const db = createTestPrismaClient();

  beforeAll(() => {
    ensureTestDatabaseSchema();
  });

  beforeEach(async () => {
    await db.review.deleteMany();
    await db.serviceRequest.deleteMany();
    await db.providerProfile.deleteMany();
    await db.user.deleteMany();
  });

  afterAll(async () => {
    await db.$disconnect();
  });

  it('registers a Customer and Provider with HttpOnly cookie and without exposing token or passwordHash', async () => {
    const customerRes = await request(testApp)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Alice Customer',
        email: 'alice@example.com',
        phone: '03001112233',
        password: 'Password123',
        role: 'CUSTOMER',
      });

    expect(customerRes.status).toBe(201);
    expect(customerRes.body.success).toBe(true);
    expect(customerRes.body.data.token).toBeUndefined();
    const customerSetCookie = findAuthSetCookieHeader(customerRes);
    expect(customerSetCookie).toBeDefined();
    expect(customerSetCookie).toMatch(/HttpOnly/i);
    expect(customerSetCookie).toMatch(/SameSite=Lax/i);
    expect(customerSetCookie).toMatch(/Path=\//i);
    expect(customerRes.body.data.user).toMatchObject({
      name: 'Alice Customer',
      email: 'alice@example.com',
      phone: '03001112233',
      role: 'CUSTOMER',
      accountStatus: 'ACTIVE',
    });
    expect(customerRes.body.data.user.passwordHash).toBeUndefined();

    const providerRes = await request(testApp)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Bob Provider',
        email: 'bob@example.com',
        password: 'Password123',
        role: 'PROVIDER',
      });

    expect(providerRes.status).toBe(201);
    expect(providerRes.body.data.token).toBeUndefined();
    expect(findAuthSetCookieHeader(providerRes)).toBeDefined();
    expect(providerRes.body.data.user.role).toBe('PROVIDER');
  });

  it('blocks ADMIN self-registration and rejects extra unknown fields with 400', async () => {
    const res = await request(testApp)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Sneaky Admin',
        email: 'admin@example.com',
        password: 'Password123',
        role: 'ADMIN',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'role' })])
    );

    const extraFieldRes = await request(testApp)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Alice Extra',
        email: 'alice.extra@example.com',
        password: 'Password123',
        role: 'CUSTOMER',
        accountStatus: 'SUSPENDED',
      });

    expect(extraFieldRes.status).toBe(400);
    expect(extraFieldRes.body.success).toBe(false);
  });

  it('returns 409 Conflict when registering a duplicate email', async () => {
    await request(testApp)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Alice Customer',
        email: 'alice@example.com',
        password: 'Password123',
        role: 'CUSTOMER',
      });

    const dupRes = await request(testApp)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Alice Duplicate',
        email: 'ALICE@example.com',
        password: 'Password123',
        role: 'CUSTOMER',
      });

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.success).toBe(false);
  });

  it('logs in valid user via HttpOnly cookie and returns 401 on invalid credentials', async () => {
    await request(testApp)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Alice Customer',
        email: 'alice@example.com',
        password: 'Password123',
        role: 'CUSTOMER',
      });

    const okRes = await request(testApp)
      .post('/api/v1/auth/login')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        email: 'alice@example.com',
        password: 'Password123',
      });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.token).toBeUndefined();
    const loginSetCookie = findAuthSetCookieHeader(okRes);
    expect(loginSetCookie).toBeDefined();
    expect(loginSetCookie).toMatch(/HttpOnly/i);
    expect(loginSetCookie).toMatch(/SameSite=Lax/i);
    expect(loginSetCookie).toMatch(/Path=\//i);
    expect(okRes.body.data.user.passwordHash).toBeUndefined();

    const wrongPassRes = await request(testApp)
      .post('/api/v1/auth/login')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        email: 'alice@example.com',
        password: 'WrongPassword',
      });
    expect(wrongPassRes.status).toBe(401);

    const unknownEmailRes = await request(testApp)
      .post('/api/v1/auth/login')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        email: 'nobody@example.com',
        password: 'Password123',
      });
    expect(unknownEmailRes.status).toBe(401);
  });

  it('protects /api/v1/auth/me, clears the cookie on logout, and rejects cookie reuse with 401', async () => {
    const unauthRes = await request(testApp).get('/api/v1/auth/me');
    expect(unauthRes.status).toBe(401);

    const unauthLogoutRes = await request(testApp)
      .post('/api/v1/auth/logout')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE);
    expect(unauthLogoutRes.status).toBe(401);

    const regRes = await request(testApp)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Alice Customer',
        email: 'alice@example.com',
        password: 'Password123',
        role: 'CUSTOMER',
      });
    const cookie = extractAuthCookie(regRes);

    const meRes = await request(testApp)
      .get('/api/v1/auth/me')
      .set('Cookie', cookie);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('alice@example.com');
    expect(meRes.body.data.user.tokenVersion).toBeUndefined();
    expect(meRes.body.data.user.passwordHash).toBeUndefined();

    const logoutRes = await request(testApp)
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE);
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.success).toBe(true);

    const clearedCookie = findAuthSetCookieHeader(logoutRes);
    expect(clearedCookie).toBeDefined();
    expect(clearedCookie).toMatch(/Max-Age=0|Expires=Thu, 01 Jan 1970/i);

    // Logged-out cookie JWT must be rejected on subsequent /me calls
    const postLogoutMeRes = await request(testApp)
      .get('/api/v1/auth/me')
      .set('Cookie', cookie);
    expect(postLogoutMeRes.status).toBe(401);
  });

  it('rejects Authorization Bearer tokens when auth cookie is absent', async () => {
    const regRes = await request(testApp)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Bearer Test User',
        email: 'bearer@example.com',
        password: 'Password123',
        role: 'CUSTOMER',
      });
    const userId = regRes.body.data.user.id as string;

    const forgedBearer = signAccessToken({
      sub: userId,
      role: 'CUSTOMER',
      email: 'bearer@example.com',
      tokenVersion: 0,
    });

    const bearerOnlyRes = await request(testApp)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${forgedBearer}`);
    expect(bearerOnlyRes.status).toBe(401);
  });

  it('blocks state-changing cookie requests on Origin/Referer mismatch or missing X-Requested-With header (403)', async () => {
    const regRes = await request(testApp)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'CSRF Guarded User',
        email: 'csrf@example.com',
        password: 'Password123',
        role: 'CUSTOMER',
      });
    const cookie = extractAuthCookie(regRes);

    const badOriginRes = await request(testApp)
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie)
      .set('Origin', 'https://evil.example')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE);
    expect(badOriginRes.status).toBe(403);
    expect(badOriginRes.body.message).toBe('Invalid request origin.');

    const badRefererRes = await request(testApp)
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie)
      .set('Referer', 'https://evil.example/form.html')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE);
    expect(badRefererRes.status).toBe(403);
    expect(badRefererRes.body.message).toBe('Invalid request origin.');

    const missingCsrfHeaderRes = await request(testApp)
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie)
      .set('Origin', 'http://localhost:5173');
    expect(missingCsrfHeaderRes.status).toBe(403);
    expect(missingCsrfHeaderRes.body.message).toBe('Missing required CSRF header.');

    // Failed CSRF attempts did not invalidate the legitimate session
    const stillValidMeRes = await request(testApp)
      .get('/api/v1/auth/me')
      .set('Cookie', cookie);
    expect(stillValidMeRes.status).toBe(200);
  });

  it('enforces RBAC: Customer calling Provider-only route returns 403 while Provider succeeds', async () => {
    const customerReg = await request(testApp)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Alice Customer',
        email: 'alice@example.com',
        password: 'Password123',
        role: 'CUSTOMER',
      });
    const providerReg = await request(testApp)
      .post('/api/v1/auth/register')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'Bob Provider',
        email: 'bob@example.com',
        password: 'Password123',
        role: 'PROVIDER',
      });

    const forbiddenRes = await request(testApp)
      .get('/api/v1/test-provider-only')
      .set('Cookie', extractAuthCookie(customerReg));
    expect(forbiddenRes.status).toBe(403);

    const allowedRes = await request(testApp)
      .get('/api/v1/test-provider-only')
      .set('Cookie', extractAuthCookie(providerReg));
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.body.data.role).toBe('PROVIDER');
  });
});
