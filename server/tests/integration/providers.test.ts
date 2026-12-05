import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { seedCategories } from '../../prisma/seed';
import { app } from '../../src/app';
import {
  CSRF_HEADER_NAME,
  CSRF_HEADER_VALUE,
  extractAuthCookie,
} from '../helpers/testAuth';
import { createTestPrismaClient, ensureTestDatabaseSchema } from '../helpers/testDb';

async function registerAndGetCookie(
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

describe('Providers Discovery & Profile API Integration (M2)', () => {
  const db = createTestPrismaClient();

  beforeAll(() => {
    ensureTestDatabaseSchema();
  });

  beforeEach(async () => {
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

  it('allows Provider to create and retrieve own profile while blocking Customer (403) and unauthenticated (401)', async () => {
    const plumbing = await db.serviceCategory.findUniqueOrThrow({
      where: { slug: 'plumbing' },
    });
    const customer = await registerAndGetCookie('Alice Customer', 'alice@example.com', 'CUSTOMER');
    const provider = await registerAndGetCookie('Bob Plumber', 'bob@example.com', 'PROVIDER');

    const unauthRes = await request(app).get('/api/v1/providers/me');
    expect(unauthRes.status).toBe(401);

    const customerForbiddenGet = await request(app)
      .get('/api/v1/providers/me')
      .set('Cookie', customer.cookie);
    expect(customerForbiddenGet.status).toBe(403);

    const customerForbiddenPut = await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', customer.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: plumbing.id,
        bioDescription: 'Not allowed as customer.',
        servicesOffered: 'Plumbing',
        serviceArea: 'DHA',
        contactPhone: '03001234567',
      });
    expect(customerForbiddenPut.status).toBe(403);

    const initialMe = await request(app)
      .get('/api/v1/providers/me')
      .set('Cookie', provider.cookie);
    expect(initialMe.status).toBe(200);
    expect(initialMe.body.data.provider).toBeNull();

    const saveRes = await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', provider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: plumbing.id,
        bioDescription: 'Experienced residential plumber for urgent and routine jobs.',
        servicesOffered: 'Pipe repair, tap installation, water heater maintenance',
        serviceArea: 'DHA Phase 5',
        contactPhone: '0300-1112233',
        availabilityStatus: 'AVAILABLE',
        availabilityNote: 'Mon-Sat, 9am-6pm',
      });

    expect(saveRes.status).toBe(200);
    expect(saveRes.body.data.provider).toMatchObject({
      name: 'Bob Plumber',
      serviceArea: 'DHA Phase 5',
      contactPhone: '0300-1112233',
      availabilityStatus: 'AVAILABLE',
      availabilityNote: 'Mon-Sat, 9am-6pm',
      isComplete: true,
      activeStatus: true,
    });
  });

  it('rejects incomplete provider profile updates with 400 validation errors', async () => {
    const provider = await registerAndGetCookie('Bob Plumber', 'bob@example.com', 'PROVIDER');

    const badRes = await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', provider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: '',
        bioDescription: 'Too short',
        servicesOffered: '',
        serviceArea: '',
        contactPhone: '',
      });

    expect(badRes.status).toBe(400);
    expect(badRes.body.success).toBe(false);
    expect(badRes.body.errors.length).toBeGreaterThanOrEqual(4);
  });

  it('filters providers by category, case-insensitive area, and keyword while excluding inactive/incomplete profiles', async () => {
    const plumbing = await db.serviceCategory.findUniqueOrThrow({ where: { slug: 'plumbing' } });
    const electrical = await db.serviceCategory.findUniqueOrThrow({
      where: { slug: 'electrical-work' },
    });

    const p1 = await registerAndGetCookie('Bob Plumber', 'bob@example.com', 'PROVIDER');
    const p2 = await registerAndGetCookie('Sara Electrician', 'sara@example.com', 'PROVIDER');
    const p3 = await registerAndGetCookie('Inactive Tech', 'inactive@example.com', 'PROVIDER');
    await registerAndGetCookie('Incomplete Provider', 'incomplete@example.com', 'PROVIDER');

    await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', p1.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: plumbing.id,
        bioDescription: 'Certified plumber serving residential buildings.',
        servicesOffered: 'Pipe leak repair, sink installation',
        serviceArea: 'DHA Phase 5',
        contactPhone: '0300-1112233',
        availabilityStatus: 'AVAILABLE',
      });

    await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', p2.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: electrical.id,
        bioDescription: 'Master electrician for residential wiring.',
        servicesOffered: 'Breaker box upgrade, ceiling fan installation',
        serviceArea: 'Gulberg III',
        contactPhone: '0300-4445566',
        availabilityStatus: 'BUSY',
      });

    await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', p3.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: plumbing.id,
        bioDescription: 'Hidden inactive provider profile.',
        servicesOffered: 'Drain cleaning',
        serviceArea: 'DHA Phase 5',
        contactPhone: '0300-7778899',
        availabilityStatus: 'UNAVAILABLE',
      });

    await db.providerProfile.update({
      where: { userId: p3.userId },
      data: { activeStatus: false },
    });

    // Public list excludes inactive and incomplete profiles
    const startMs = Date.now();
    const allRes = await request(app).get('/api/v1/providers');
    const elapsedMs = Date.now() - startMs;

    expect(allRes.status).toBe(200);
    expect(elapsedMs).toBeLessThan(3000);
    expect(allRes.body.data.items).toHaveLength(2);
    expect(allRes.body.data.pagination).toMatchObject({
      page: 1,
      limit: 12,
      total: 2,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    });

    // Filter by category slug
    const byCategory = await request(app).get('/api/v1/providers?category=plumbing');
    expect(byCategory.status).toBe(200);
    expect(byCategory.body.data.items).toHaveLength(1);
    expect(byCategory.body.data.items[0].name).toBe('Bob Plumber');

    // Filter by area (case-insensitive partial match)
    const byArea = await request(app).get('/api/v1/providers?area=dha');
    expect(byArea.status).toBe(200);
    expect(byArea.body.data.items).toHaveLength(1);
    expect(byArea.body.data.items[0].serviceArea).toBe('DHA Phase 5');

    // Filter by keyword q
    const byKeyword = await request(app).get('/api/v1/providers?q=breaker');
    expect(byKeyword.status).toBe(200);
    expect(byKeyword.body.data.items).toHaveLength(1);
    expect(byKeyword.body.data.items[0].name).toBe('Sara Electrician');

    // Detail endpoint returns public info without leaking email/passwordHash
    const providerId = byCategory.body.data.items[0].id as string;
    const detailRes = await request(app).get(`/api/v1/providers/${providerId}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.provider).toMatchObject({
      id: providerId,
      name: 'Bob Plumber',
      averageRating: null,
      reviewCount: 0,
    });
    expect(detailRes.body.data.provider.email).toBeUndefined();
    expect(detailRes.body.data.provider.passwordHash).toBeUndefined();

    // Inactive provider detail returns 404
    const inactiveProfile = await db.providerProfile.findUniqueOrThrow({
      where: { userId: p3.userId },
    });
    const inactiveDetailRes = await request(app).get(`/api/v1/providers/${inactiveProfile.id}`);
    expect(inactiveDetailRes.status).toBe(404);
  });

  it('prevents admin-deactivated provider from self-reactivating via PUT /providers/me and rejects activeStatus/whitespace fields', async () => {
    const plumbing = await db.serviceCategory.findUniqueOrThrow({ where: { slug: 'plumbing' } });
    const provider = await registerAndGetCookie('Bob Plumber', 'bob.mod@example.com', 'PROVIDER');

    await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', provider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: plumbing.id,
        bioDescription: 'Experienced residential plumber.',
        servicesOffered: 'Pipe repair',
        serviceArea: 'Downtown',
        contactPhone: '0300-1112233',
        availabilityStatus: 'AVAILABLE',
      });

    // Simulate admin soft-deactivation
    await db.providerProfile.update({
      where: { userId: provider.userId },
      data: { activeStatus: false },
    });

    // Sending activeStatus: true is rejected with 400
    const reactivateAttempt = await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', provider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: plumbing.id,
        bioDescription: 'Trying to self-reactivate.',
        servicesOffered: 'Pipe repair',
        serviceArea: 'Downtown',
        contactPhone: '0300-1112233',
        availabilityStatus: 'AVAILABLE',
        activeStatus: true,
      });
    expect(reactivateAttempt.status).toBe(400);

    // Valid profile edit preserves activeStatus: false
    const validEdit = await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', provider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: plumbing.id,
        bioDescription: 'Updated bio while deactivated by admin.',
        servicesOffered: 'Pipe repair, maintenance',
        serviceArea: 'Downtown',
        contactPhone: '0300-1112233',
        availabilityStatus: 'AVAILABLE',
      });
    expect(validEdit.status).toBe(200);
    expect(validEdit.body.data.provider.activeStatus).toBe(false);

    // Whitespace-only text fields fail 400
    const whitespaceRes = await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', provider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: plumbing.id,
        bioDescription: '                ',
        servicesOffered: '    ',
        serviceArea: '    ',
        contactPhone: '0300-1112233',
      });
    expect(whitespaceRes.status).toBe(400);
  });
});
