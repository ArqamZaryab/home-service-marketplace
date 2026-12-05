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

describe('Service Requests Workflow, Privacy & RBAC API Integration (M3)', () => {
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

  async function createActiveProvider(name: string, email: string) {
    const plumbing = await db.serviceCategory.findUniqueOrThrow({ where: { slug: 'plumbing' } });
    const account = await registerUser(name, email, 'PROVIDER');
    const profRes = await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', account.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: plumbing.id,
        bioDescription: 'Experienced plumber for residential repairs.',
        servicesOffered: 'Pipe repair, leak fixing',
        serviceArea: 'DHA Phase 5',
        contactPhone: '0300-1112233',
        availabilityStatus: 'AVAILABLE',
      });

    return {
      ...account,
      providerProfileId: profRes.body.data.provider.id as string,
    };
  }

  it('allows Customer to create a PENDING request and enforces role/ownership isolation on read & privacy', async () => {
    const customer1 = await registerUser('Alice Customer', 'alice@example.com', 'CUSTOMER');
    const customer2 = await registerUser('Eve Customer', 'eve@example.com', 'CUSTOMER');
    const provider1 = await createActiveProvider('Bob Plumber', 'bob@example.com');
    const provider2 = await createActiveProvider('Other Plumber', 'other@example.com');

    // Provider cannot create a customer service request
    const providerCreateRes = await request(app)
      .post('/api/v1/requests')
      .set('Cookie', provider1.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        providerId: provider2.providerProfileId,
        serviceDescription: 'Providers cannot submit requests as customers.',
        preferredTime: 'Tomorrow 2pm',
        contactPhone: '0300-0000000',
        serviceAddress: 'Secret Address 123',
      });
    expect(providerCreateRes.status).toBe(403);

    // Customer creates request
    const createRes = await request(app)
      .post('/api/v1/requests')
      .set('Cookie', customer1.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        providerId: provider1.providerProfileId,
        serviceDescription: 'Bathroom tap is leaking continuously.',
        preferredTime: 'Saturday 11:00 AM',
        contactPhone: '0321-5556677',
        serviceAddress: 'House 42, Street 8, DHA Phase 5',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.request).toMatchObject({
      status: 'PENDING',
      customerId: customer1.userId,
      providerId: provider1.providerProfileId,
      contactPhone: '0321-5556677',
      serviceAddress: 'House 42, Street 8, DHA Phase 5',
    });

    const requestId = createRes.body.data.request.id as string;

    // Owning customer and assigned provider can view private address/phone
    const custView = await request(app)
      .get(`/api/v1/requests/${requestId}`)
      .set('Cookie', customer1.cookie);
    expect(custView.status).toBe(200);
    expect(custView.body.data.request.serviceAddress).toBe('House 42, Street 8, DHA Phase 5');

    const provView = await request(app)
      .get(`/api/v1/requests/${requestId}`)
      .set('Cookie', provider1.cookie);
    expect(provView.status).toBe(200);
    expect(provView.body.data.request.serviceAddress).toBe('House 42, Street 8, DHA Phase 5');

    // Unrelated customer or provider receives 403
    const otherCustView = await request(app)
      .get(`/api/v1/requests/${requestId}`)
      .set('Cookie', customer2.cookie);
    expect(otherCustView.status).toBe(403);

    const otherProvView = await request(app)
      .get(`/api/v1/requests/${requestId}`)
      .set('Cookie', provider2.cookie);
    expect(otherProvView.status).toBe(403);

    // Unauthenticated returns 401
    const unauthView = await request(app).get(`/api/v1/requests/${requestId}`);
    expect(unauthView.status).toBe(401);

    // GET /requests/mine is scoped to each role/user
    const cust1Mine = await request(app)
      .get('/api/v1/requests/mine')
      .set('Cookie', customer1.cookie);
    expect(cust1Mine.status).toBe(200);
    expect(cust1Mine.body.data.items).toHaveLength(1);
    expect(cust1Mine.body.data.pagination.total).toBe(1);

    const cust2Mine = await request(app)
      .get('/api/v1/requests/mine')
      .set('Cookie', customer2.cookie);
    expect(cust2Mine.status).toBe(200);
    expect(cust2Mine.body.data.items).toHaveLength(0);
    expect(cust2Mine.body.data.pagination.total).toBe(0);

    // Public provider endpoints never leak customer serviceAddress or request contact info
    const publicProviders = await request(app).get('/api/v1/providers');
    const publicDetail = await request(app).get(
      `/api/v1/providers/${provider1.providerProfileId}`
    );
    expect(JSON.stringify(publicProviders.body)).not.toContain('House 42, Street 8');
    expect(JSON.stringify(publicDetail.body)).not.toContain('House 42, Street 8');
    expect(JSON.stringify(publicDetail.body)).not.toContain('0321-5556677');
  });

  it('enforces state machine and role permissions across Accept, Complete, Decline, and Cancel', async () => {
    const customer = await registerUser('Alice Customer', 'alice@example.com', 'CUSTOMER');
    const provider = await createActiveProvider('Bob Plumber', 'bob@example.com');

    const r1 = await request(app)
      .post('/api/v1/requests')
      .set('Cookie', customer.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        providerId: provider.providerProfileId,
        serviceDescription: 'Kitchen sink drain is blocked.',
        preferredTime: 'Monday 10:00 AM',
        contactPhone: '0321-5556677',
        serviceAddress: 'House 10, Block B',
      });
    const req1Id = r1.body.data.request.id as string;

    // Customer cannot Accept or Complete (403)
    const custAccept = await request(app)
      .patch(`/api/v1/requests/${req1Id}/status`)
      .set('Cookie', customer.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ status: 'ACCEPTED' });
    expect(custAccept.status).toBe(403);

    const custComplete = await request(app)
      .patch(`/api/v1/requests/${req1Id}/status`)
      .set('Cookie', customer.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ status: 'COMPLETED' });
    expect(custComplete.status).toBe(403);

    // Provider cannot Cancel on behalf of customer (403)
    const provCancel = await request(app)
      .patch(`/api/v1/requests/${req1Id}/status`)
      .set('Cookie', provider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ status: 'CANCELLED' });
    expect(provCancel.status).toBe(403);

    // Provider cannot complete before accepting (409)
    const earlyComplete = await request(app)
      .patch(`/api/v1/requests/${req1Id}/status`)
      .set('Cookie', provider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ status: 'COMPLETED' });
    expect(earlyComplete.status).toBe(409);

    // Provider accepts -> PENDING -> ACCEPTED -> COMPLETED
    const acceptRes = await request(app)
      .patch(`/api/v1/requests/${req1Id}/status`)
      .set('Cookie', provider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ status: 'ACCEPTED' });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.data.request.status).toBe('ACCEPTED');

    const completeRes = await request(app)
      .patch(`/api/v1/requests/${req1Id}/status`)
      .set('Cookie', provider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ status: 'COMPLETED' });
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.data.request.status).toBe('COMPLETED');

    // Terminal COMPLETED request cannot be cancelled (409)
    const postCompleteCancel = await request(app)
      .patch(`/api/v1/requests/${req1Id}/status`)
      .set('Cookie', customer.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ status: 'CANCELLED' });
    expect(postCompleteCancel.status).toBe(409);

    // Second request: Customer cancels PENDING request
    const r2 = await request(app)
      .post('/api/v1/requests')
      .set('Cookie', customer.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        providerId: provider.providerProfileId,
        serviceDescription: 'Install new water filter.',
        preferredTime: 'Tuesday 3:00 PM',
        contactPhone: '0321-5556677',
        serviceAddress: 'House 10, Block B',
      });
    const req2Id = r2.body.data.request.id as string;

    const cancelRes = await request(app)
      .patch(`/api/v1/requests/${req2Id}/status`)
      .set('Cookie', customer.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ status: 'CANCELLED' });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.request.status).toBe('CANCELLED');
  });

  it('handles concurrent PATCH /requests/:id/status transitions atomically (one 200, one 409)', async () => {
    const customer = await registerUser('Alice Customer', 'alice.race@example.com', 'CUSTOMER');
    const provider = await createActiveProvider('Bob Plumber', 'bob.race@example.com');

    const created = await request(app)
      .post('/api/v1/requests')
      .set('Cookie', customer.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        providerId: provider.providerProfileId,
        serviceDescription: 'Leaking pipe race condition test.',
        preferredTime: 'Tomorrow 9:00 AM',
        contactPhone: '0321-5556677',
        serviceAddress: 'House 20, Street 3',
      });
    const requestId = created.body.data.request.id as string;

    const [cancelRes, acceptRes] = await Promise.all([
      request(app)
        .patch(`/api/v1/requests/${requestId}/status`)
        .set('Cookie', customer.cookie)
        .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
        .send({ status: 'CANCELLED' }),
      request(app)
        .patch(`/api/v1/requests/${requestId}/status`)
        .set('Cookie', provider.cookie)
        .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
        .send({ status: 'ACCEPTED' }),
    ]);

    const statuses = [cancelRes.status, acceptRes.status].sort((a, b) => a - b);
    expect(statuses).toEqual([200, 409]);
  });
});
