import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { seedAdminUser, seedCategories } from '../../prisma/seed';
import { app } from '../../src/app';
import {
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
  extractAuthCookie,
} from '../helpers/testAuth';
import { createTestPrismaClient, ensureTestDatabaseSchema } from '../helpers/testDb';

async function registerUser(
  name: string,
  email: string,
  role: 'CUSTOMER' | 'PROVIDER'
): Promise<{ cookie: string; userId: string }> {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
    .send({
      name,
      email,
      password: 'Password123',
      role,
    });
  return {
    cookie: extractAuthCookie(res),
    userId: res.body.data.user.id as string,
  };
}

describe('Paginated Endpoints & Query Bounds Integration (M6 Batch 2)', () => {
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
    await db.serviceCategory.deleteMany();
    await seedCategories(db);
  });

  afterAll(async () => {
    await db.$disconnect();
  });

  it('paginates GET /providers with zero duplicate IDs across pages and rejects invalid bounds with 400', async () => {
    const plumbing = await db.serviceCategory.findUniqueOrThrow({ where: { slug: 'plumbing' } });

    for (let i = 1; i <= 5; i++) {
      const provider = await registerUser(`Provider ${i}`, `prov${i}@example.com`, 'PROVIDER');
      await request(app)
        .put('/api/v1/providers/me')
        .set('Cookie', provider.cookie)
        .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
        .send({
          categoryId: plumbing.id,
          bioDescription: `Experienced home specialist number ${i}.`,
          servicesOffered: 'Pipe repair, maintenance',
          serviceArea: 'Downtown',
          contactPhone: `0300-000000${i}`,
          availabilityStatus: 'AVAILABLE',
        });
    }

    const [p1, p2, p3] = await Promise.all([
      request(app).get('/api/v1/providers?page=1&limit=2'),
      request(app).get('/api/v1/providers?page=2&limit=2'),
      request(app).get('/api/v1/providers?page=3&limit=2'),
    ]);

    expect(p1.status).toBe(200);
    expect(p2.status).toBe(200);
    expect(p3.status).toBe(200);

    expect(p1.body.data.items).toHaveLength(2);
    expect(p2.body.data.items).toHaveLength(2);
    expect(p2.body.data.pagination).toEqual({
      page: 2,
      limit: 2,
      total: 5,
      totalPages: 3,
      hasNextPage: true,
      hasPrevPage: true,
    });
    expect(p3.body.data.items).toHaveLength(1);
    expect(p3.body.data.pagination.hasNextPage).toBe(false);

    const allIds = [
      ...p1.body.data.items.map((item: { id: string }) => item.id),
      ...p2.body.data.items.map((item: { id: string }) => item.id),
      ...p3.body.data.items.map((item: { id: string }) => item.id),
    ];
    expect(new Set(allIds).size).toBe(5);

    const badLimitRes = await request(app).get('/api/v1/providers?limit=100');
    expect(badLimitRes.status).toBe(400);

    const badPageRes = await request(app).get('/api/v1/providers?page=0');
    expect(badPageRes.status).toBe(400);
  });

  it('returns standardized pagination across requests, reviews, admin providers, and admin categories', async () => {
    const adminSeed = await seedAdminUser(db);
    const adminPassword = process.env.ADMIN_SEED_PASSWORD ?? 'Admin@12345';
    const adminLogin = await request(app)
      .post('/api/v1/auth/login')
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ email: adminSeed.email, password: adminPassword });
    const adminCookie = extractAuthCookie(adminLogin);

    const plumbing = await db.serviceCategory.findUniqueOrThrow({ where: { slug: 'plumbing' } });
    const provider = await registerUser('Master Plumber', 'master@example.com', 'PROVIDER');
    const profileRes = await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', provider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: plumbing.id,
        bioDescription: 'Master residential specialist for reviews pagination test.',
        servicesOffered: 'Pipe repairs, drain checks',
        serviceArea: 'Midtown',
        contactPhone: '0300-1112233',
        availabilityStatus: 'AVAILABLE',
      });
    const providerProfileId = profileRes.body.data.provider.id as string;

    const secondProvider = await registerUser('Second Tech', 'second@example.com', 'PROVIDER');
    await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', secondProvider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: plumbing.id,
        bioDescription: 'Secondary specialist for admin listing pagination.',
        servicesOffered: 'General fixes',
        serviceArea: 'Uptown',
        contactPhone: '0300-9998877',
        availabilityStatus: 'BUSY',
      });

    const thirdProvider = await registerUser('Third Tech', 'third@example.com', 'PROVIDER');
    await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', thirdProvider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: plumbing.id,
        bioDescription: 'Third specialist for admin listing pagination.',
        servicesOffered: 'Leak detection',
        serviceArea: 'Eastside',
        contactPhone: '0300-7776655',
        availabilityStatus: 'AVAILABLE',
      });

    const customer = await registerUser('Alice Buyer', 'alice.pag@example.com', 'CUSTOMER');

    // Create 3 completed requests and 3 reviews
    for (let i = 1; i <= 3; i++) {
      const reqRes = await request(app)
        .post('/api/v1/requests')
        .set('Cookie', customer.cookie)
        .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
        .send({
          providerId: providerProfileId,
          serviceDescription: `Service request item ${i} needing completion.`,
          preferredTime: `Day ${i} 10:00 AM`,
          contactPhone: '0321-5550000',
          serviceAddress: `House ${i}, Elm Street`,
        });
      const reqId = reqRes.body.data.request.id as string;

      await request(app)
        .patch(`/api/v1/requests/${reqId}/status`)
        .set('Cookie', provider.cookie)
        .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
        .send({ status: 'ACCEPTED' });
      await request(app)
        .patch(`/api/v1/requests/${reqId}/status`)
        .set('Cookie', provider.cookie)
        .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
        .send({ status: 'COMPLETED' });

      await request(app)
        .post('/api/v1/reviews')
        .set('Cookie', customer.cookie)
        .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
        .send({
          requestId: reqId,
          rating: 5,
          comment: `Great service job #${i}.`,
        });
    }

    const reqPage2 = await request(app)
      .get('/api/v1/requests/mine?page=2&limit=2')
      .set('Cookie', customer.cookie);
    expect(reqPage2.status).toBe(200);
    expect(reqPage2.body.data.items).toHaveLength(1);
    expect(reqPage2.body.data.pagination).toEqual({
      page: 2,
      limit: 2,
      total: 3,
      totalPages: 2,
      hasNextPage: false,
      hasPrevPage: true,
    });

    const reviewsPage2 = await request(app).get(
      `/api/v1/providers/${providerProfileId}/reviews?page=2&limit=2`
    );
    expect(reviewsPage2.status).toBe(200);
    expect(reviewsPage2.body.data.items).toHaveLength(1);
    expect(reviewsPage2.body.data.pagination).toEqual({
      page: 2,
      limit: 2,
      total: 3,
      totalPages: 2,
      hasNextPage: false,
      hasPrevPage: true,
    });

    const adminProvPage2 = await request(app)
      .get('/api/v1/admin/providers?page=2&limit=2&status=ACTIVE')
      .set('Cookie', adminCookie);
    expect(adminProvPage2.status).toBe(200);
    expect(adminProvPage2.body.data.items).toHaveLength(1);
    expect(adminProvPage2.body.data.pagination).toEqual({
      page: 2,
      limit: 2,
      total: 3,
      totalPages: 2,
      hasNextPage: false,
      hasPrevPage: true,
    });

    const adminCatPage2 = await request(app)
      .get('/api/v1/admin/categories?page=2&limit=4')
      .set('Cookie', adminCookie);
    expect(adminCatPage2.status).toBe(200);
    expect(adminCatPage2.body.data.items).toHaveLength(2);
    expect(adminCatPage2.body.data.pagination).toEqual({
      page: 2,
      limit: 4,
      total: 6,
      totalPages: 2,
      hasNextPage: false,
      hasPrevPage: true,
    });
  });
});
