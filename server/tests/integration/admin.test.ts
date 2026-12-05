import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { seedAdminUser, seedCategories } from '../../prisma/seed';
import { app } from '../../src/app';
import { hashPassword } from '../../src/utils/password';
import {
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
  extractAuthCookie,
} from '../helpers/testAuth';
import { createTestPrismaClient, ensureTestDatabaseSchema } from '../helpers/testDb';

describe('Admin API Integration', () => {
  const db = createTestPrismaClient();

  beforeAll(() => {
    ensureTestDatabaseSchema();
  });

  beforeEach(async () => {
    await db.review.deleteMany();
    await db.serviceRequest.deleteMany();
    await db.providerProfile.deleteMany();
    await db.passwordResetToken.deleteMany();
    await db.user.deleteMany();
    await db.serviceCategory.deleteMany();
    await seedCategories(db);
  });

  afterAll(async () => {
    await db.$disconnect();
  });

  async function loginAs(email: string, password: string): Promise<string> {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ email, password });
    expect(res.status).toBe(200);
    return extractAuthCookie(res);
  }

  async function seedUsersAndCookies() {
    const adminSeed = await seedAdminUser(db);
    const adminPassword = process.env.ADMIN_SEED_PASSWORD ?? 'Admin@12345';

    const customerPasswordHash = await hashPassword('Customer@123');
    const providerPasswordHash = await hashPassword('Provider@123');

    const customer = await db.user.create({
      data: {
        name: 'Test Customer',
        email: 'customer.admin.test@example.com',
        passwordHash: customerPasswordHash,
        role: 'CUSTOMER',
      },
    });

    const providerUser = await db.user.create({
      data: {
        name: 'Test Provider',
        email: 'provider.admin.test@example.com',
        passwordHash: providerPasswordHash,
        role: 'PROVIDER',
      },
    });

    const plumbing = await db.serviceCategory.findUniqueOrThrow({
      where: { slug: 'plumbing' },
    });

    const providerProfile = await db.providerProfile.create({
      data: {
        userId: providerUser.id,
        categoryId: plumbing.id,
        bioDescription: 'Licensed master plumber with 10 years of experience.',
        servicesOffered: 'Pipe repairs, drain cleaning, faucet replacement',
        serviceArea: 'Downtown',
        contactPhone: '+15550109988',
        availabilityStatus: 'AVAILABLE',
        activeStatus: true,
      },
    });

    const adminCookie = await loginAs(adminSeed.email, adminPassword);
    const customerCookie = await loginAs(customer.email, 'Customer@123');
    const providerCookie = await loginAs(providerUser.email, 'Provider@123');

    return {
      adminCookie,
      customerCookie,
      providerCookie,
      customer,
      providerUser,
      providerProfile,
      plumbing,
    };
  }

  it('rejects unauthenticated requests with 401 and non-admin roles with 403', async () => {
    const { customerCookie, providerCookie, providerProfile, plumbing } =
      await seedUsersAndCookies();

    const endpoints: Array<{
      method: 'get' | 'post' | 'patch';
      path: string;
      body?: Record<string, unknown>;
    }> = [
      { method: 'get', path: '/api/v1/admin/categories' },
      {
        method: 'post',
        path: '/api/v1/admin/categories',
        body: { name: 'HVAC', description: 'Heating and cooling repairs.' },
      },
      {
        method: 'patch',
        path: `/api/v1/admin/categories/${plumbing.id}`,
        body: { activeStatus: false },
      },
      { method: 'get', path: '/api/v1/admin/providers' },
      {
        method: 'patch',
        path: `/api/v1/admin/providers/${providerProfile.id}/status`,
        body: { activeStatus: false },
      },
    ];

    for (const endpoint of endpoints) {
      const unauthRes = await request(app)
        [endpoint.method](endpoint.path)
        .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
        .send(endpoint.body);
      expect(unauthRes.status).toBe(401);

      const customerRes = await request(app)
        [endpoint.method](endpoint.path)
        .set('Cookie', customerCookie)
        .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
        .send(endpoint.body);
      expect(customerRes.status).toBe(403);

      const providerRes = await request(app)
        [endpoint.method](endpoint.path)
        .set('Cookie', providerCookie)
        .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
        .send(endpoint.body);
      expect(providerRes.status).toBe(403);
    }
  });

  it('allows ADMIN to create, update, and soft-deactivate categories', async () => {
    const { adminCookie } = await seedUsersAndCookies();

    const createRes = await request(app)
      .post('/api/v1/admin/categories')
      .set('Cookie', adminCookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'HVAC & Cooling',
        description: 'Air conditioning repair, furnace servicing, and ventilation.',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.success).toBe(true);
    expect(createRes.body.data.category.slug).toBe('hvac-cooling');
    expect(createRes.body.data.category.activeStatus).toBe(true);

    const createdId = createRes.body.data.category.id as string;

    const duplicateRes = await request(app)
      .post('/api/v1/admin/categories')
      .set('Cookie', adminCookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        name: 'HVAC & Cooling',
        description: 'Duplicate category attempt.',
      });
    expect(duplicateRes.status).toBe(409);

    const deactivateRes = await request(app)
      .patch(`/api/v1/admin/categories/${createdId}`)
      .set('Cookie', adminCookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ activeStatus: false });

    expect(deactivateRes.status).toBe(200);
    expect(deactivateRes.body.data.category.activeStatus).toBe(false);

    // Public category list excludes inactive categories.
    const publicCatsRes = await request(app).get('/api/v1/categories');
    expect(publicCatsRes.status).toBe(200);
    expect(
      publicCatsRes.body.data.categories.some((c: { id: string }) => c.id === createdId)
    ).toBe(false);

    // Admin category list still includes inactive categories.
    const adminCatsRes = await request(app)
      .get('/api/v1/admin/categories')
      .set('Cookie', adminCookie);
    expect(adminCatsRes.status).toBe(200);
    expect(
      adminCatsRes.body.data.items.some(
        (c: { id: string; activeStatus: boolean }) => c.id === createdId && !c.activeStatus
      )
    ).toBe(true);
  });

  it('deactivating a provider removes them from public search while preserving historical requests & reviews (NFR-07)', async () => {
    const { adminCookie, customer, providerProfile } = await seedUsersAndCookies();

    // Create historical completed request and review for this provider.
    const historicalRequest = await db.serviceRequest.create({
      data: {
        customerId: customer.id,
        providerId: providerProfile.id,
        serviceDescription: 'Water dripping under the sink trap.',
        preferredTime: '2026-12-01 10:00 AM',
        contactPhone: '+15550101234',
        serviceAddress: '123 Maple Street',
        status: 'COMPLETED',
      },
    });

    const historicalReview = await db.review.create({
      data: {
        requestId: historicalRequest.id,
        customerId: customer.id,
        providerId: providerProfile.id,
        rating: 5,
        comment: 'Prompt and clean work.',
      },
    });

    // Provider appears in public search initially.
    const beforeSearch = await request(app).get('/api/v1/providers');
    expect(beforeSearch.status).toBe(200);
    expect(
      beforeSearch.body.data.items.some((p: { id: string }) => p.id === providerProfile.id)
    ).toBe(true);

    // Admin soft-deactivates provider listing.
    const deactivateRes = await request(app)
      .patch(`/api/v1/admin/providers/${providerProfile.id}/status`)
      .set('Cookie', adminCookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ activeStatus: false });

    expect(deactivateRes.status).toBe(200);
    expect(deactivateRes.body.data.provider.activeStatus).toBe(false);

    // Provider is removed from public search.
    const afterSearch = await request(app).get('/api/v1/providers');
    expect(afterSearch.status).toBe(200);
    expect(
      afterSearch.body.data.items.some((p: { id: string }) => p.id === providerProfile.id)
    ).toBe(false);

    // Admin listing still shows the deactivated provider with request & review counts.
    const adminList = await request(app)
      .get('/api/v1/admin/providers')
      .set('Cookie', adminCookie);
    expect(adminList.status).toBe(200);
    const listedProvider = adminList.body.data.items.find(
      (p: { id: string }) => p.id === providerProfile.id
    );
    expect(listedProvider).toBeDefined();
    expect(listedProvider.activeStatus).toBe(false);
    expect(listedProvider.requestCount).toBe(1);
    expect(listedProvider.reviewCount).toBe(1);

    // Historical ServiceRequest and Review remain preserved in DB.
    const preservedRequest = await db.serviceRequest.findUnique({
      where: { id: historicalRequest.id },
    });
    const preservedReview = await db.review.findUnique({
      where: { id: historicalReview.id },
    });
    expect(preservedRequest).not.toBeNull();
    expect(preservedReview).not.toBeNull();

    // Admin can reactivate the provider listing.
    const reactivateRes = await request(app)
      .patch(`/api/v1/admin/providers/${providerProfile.id}/status`)
      .set('Cookie', adminCookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ activeStatus: true });
    expect(reactivateRes.status).toBe(200);
    expect(reactivateRes.body.data.provider.activeStatus).toBe(true);

    const restoredSearch = await request(app).get('/api/v1/providers');
    expect(
      restoredSearch.body.data.items.some((p: { id: string }) => p.id === providerProfile.id)
    ).toBe(true);
  });
});
