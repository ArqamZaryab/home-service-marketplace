import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { authenticate } from '../../src/middleware/authenticate';
import { requireRole } from '../../src/middleware/requireRole';
import { sendSuccess } from '../../src/utils/response';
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
    await prisma.$disconnect();
  });

  it('registers a Customer and Provider without exposing passwordHash', async () => {
    const customerRes = await request(testApp).post('/api/v1/auth/register').send({
      name: 'Alice Customer',
      email: 'alice@example.com',
      phone: '03001112233',
      password: 'Password123',
      role: 'CUSTOMER',
    });

    expect(customerRes.status).toBe(201);
    expect(customerRes.body.success).toBe(true);
    expect(customerRes.body.data.token).toEqual(expect.any(String));
    expect(customerRes.body.data.user).toMatchObject({
      name: 'Alice Customer',
      email: 'alice@example.com',
      phone: '03001112233',
      role: 'CUSTOMER',
      accountStatus: 'ACTIVE',
    });
    expect(customerRes.body.data.user.passwordHash).toBeUndefined();

    const providerRes = await request(testApp).post('/api/v1/auth/register').send({
      name: 'Bob Provider',
      email: 'bob@example.com',
      password: 'Password123',
      role: 'PROVIDER',
    });

    expect(providerRes.status).toBe(201);
    expect(providerRes.body.data.user.role).toBe('PROVIDER');
  });

  it('blocks ADMIN self-registration with 400 validation error', async () => {
    const res = await request(testApp).post('/api/v1/auth/register').send({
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
  });

  it('returns 409 Conflict when registering a duplicate email', async () => {
    await request(testApp).post('/api/v1/auth/register').send({
      name: 'Alice Customer',
      email: 'alice@example.com',
      password: 'Password123',
      role: 'CUSTOMER',
    });

    const dupRes = await request(testApp).post('/api/v1/auth/register').send({
      name: 'Alice Duplicate',
      email: 'ALICE@example.com',
      password: 'Password123',
      role: 'CUSTOMER',
    });

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.success).toBe(false);
  });

  it('logs in valid user and returns 401 on invalid credentials', async () => {
    await request(testApp).post('/api/v1/auth/register').send({
      name: 'Alice Customer',
      email: 'alice@example.com',
      password: 'Password123',
      role: 'CUSTOMER',
    });

    const okRes = await request(testApp).post('/api/v1/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123',
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.token).toEqual(expect.any(String));
    expect(okRes.body.data.user.passwordHash).toBeUndefined();

    const wrongPassRes = await request(testApp).post('/api/v1/auth/login').send({
      email: 'alice@example.com',
      password: 'WrongPassword',
    });
    expect(wrongPassRes.status).toBe(401);

    const unknownEmailRes = await request(testApp).post('/api/v1/auth/login').send({
      email: 'nobody@example.com',
      password: 'Password123',
    });
    expect(unknownEmailRes.status).toBe(401);
  });

  it('protects /api/v1/auth/me and supports logout', async () => {
    const unauthRes = await request(testApp).get('/api/v1/auth/me');
    expect(unauthRes.status).toBe(401);

    const regRes = await request(testApp).post('/api/v1/auth/register').send({
      name: 'Alice Customer',
      email: 'alice@example.com',
      password: 'Password123',
      role: 'CUSTOMER',
    });
    const token = regRes.body.data.token as string;

    const meRes = await request(testApp)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('alice@example.com');

    const logoutRes = await request(testApp).post('/api/v1/auth/logout');
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.success).toBe(true);
  });

  it('enforces RBAC: Customer calling Provider-only route returns 403 while Provider succeeds', async () => {
    const customerReg = await request(testApp).post('/api/v1/auth/register').send({
      name: 'Alice Customer',
      email: 'alice@example.com',
      password: 'Password123',
      role: 'CUSTOMER',
    });
    const providerReg = await request(testApp).post('/api/v1/auth/register').send({
      name: 'Bob Provider',
      email: 'bob@example.com',
      password: 'Password123',
      role: 'PROVIDER',
    });

    const forbiddenRes = await request(testApp)
      .get('/api/v1/test-provider-only')
      .set('Authorization', `Bearer ${customerReg.body.data.token}`);
    expect(forbiddenRes.status).toBe(403);

    const allowedRes = await request(testApp)
      .get('/api/v1/test-provider-only')
      .set('Authorization', `Bearer ${providerReg.body.data.token}`);
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.body.data.role).toBe('PROVIDER');
  });
});
