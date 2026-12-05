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

describe('Ratings & Reviews API Integration (M4)', () => {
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

  async function setupProviderAndRequests() {
    const plumbing = await db.serviceCategory.findUniqueOrThrow({ where: { slug: 'plumbing' } });
    const customer1 = await registerUser('Alice Customer', 'alice@example.com', 'CUSTOMER');
    const customer2 = await registerUser('Eve Customer', 'eve@example.com', 'CUSTOMER');
    const provider = await registerUser('Bob Plumber', 'bob@example.com', 'PROVIDER');

    const profileRes = await request(app)
      .put('/api/v1/providers/me')
      .set('Cookie', provider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        categoryId: plumbing.id,
        bioDescription: 'Licensed residential plumber with 10 years experience.',
        servicesOffered: 'Pipe repair, tap installation',
        serviceArea: 'DHA Phase 5',
        contactPhone: '0300-1112233',
        availabilityStatus: 'AVAILABLE',
      });
    const providerProfileId = profileRes.body.data.provider.id as string;

    const createReq = async (cookie: string, desc: string) => {
      const res = await request(app)
        .post('/api/v1/requests')
        .set('Cookie', cookie)
        .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
        .send({
          providerId: providerProfileId,
          serviceDescription: desc,
          preferredTime: 'Tomorrow 10:00 AM',
          contactPhone: '0321-5550000',
          serviceAddress: 'Private Home Address 77, Street 9',
        });
      return res.body.data.request.id as string;
    };

    const pendingReqId = await createReq(customer1.cookie, 'Pending tap repair request.');
    const completedReq1Id = await createReq(customer1.cookie, 'Completed sink leak repair.');
    const completedReq2Id = await createReq(customer2.cookie, 'Completed drain cleanup job.');

    for (const reqId of [completedReq1Id, completedReq2Id]) {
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
    }

    return {
      customer1,
      customer2,
      provider,
      providerProfileId,
      pendingReqId,
      completedReq1Id,
      completedReq2Id,
    };
  }

  it('enforces COMPLETED status, ownership, 1-review-per-request, and updates provider rating summary', async () => {
    const {
      customer1,
      customer2,
      provider,
      providerProfileId,
      pendingReqId,
      completedReq1Id,
      completedReq2Id,
    } = await setupProviderAndRequests();

    // Reject review on non-completed request (409)
    const pendingAttempt = await request(app)
      .post('/api/v1/reviews')
      .set('Cookie', customer1.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        requestId: pendingReqId,
        rating: 5,
        comment: 'Trying to review too early.',
      });
    expect(pendingAttempt.status).toBe(409);

    // Reject review on another customer's request (403)
    const otherUserAttempt = await request(app)
      .post('/api/v1/reviews')
      .set('Cookie', customer1.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        requestId: completedReq2Id,
        rating: 5,
        comment: 'Not my request.',
      });
    expect(otherUserAttempt.status).toBe(403);

    // Provider cannot submit a review (403)
    const providerAttempt = await request(app)
      .post('/api/v1/reviews')
      .set('Cookie', provider.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        requestId: completedReq1Id,
        rating: 5,
        comment: 'Self-review attempt.',
      });
    expect(providerAttempt.status).toBe(403);

    // Customer 1 submits review on own COMPLETED request -> 201
    const review1Res = await request(app)
      .post('/api/v1/reviews')
      .set('Cookie', customer1.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        requestId: completedReq1Id,
        rating: 5,
        comment: 'Arrived on time and fixed the sink leak cleanly.',
      });
    expect(review1Res.status).toBe(201);
    expect(review1Res.body.data.review).toMatchObject({
      requestId: completedReq1Id,
      providerId: providerProfileId,
      rating: 5,
      customer: { id: customer1.userId, name: 'Alice Customer' },
    });

    // Duplicate review on same request -> 409
    const duplicateRes = await request(app)
      .post('/api/v1/reviews')
      .set('Cookie', customer1.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        requestId: completedReq1Id,
        rating: 4,
        comment: 'Duplicate review attempt.',
      });
    expect(duplicateRes.status).toBe(409);

    // Customer 2 submits 4-star review on own COMPLETED request -> average becomes 4.5
    const review2Res = await request(app)
      .post('/api/v1/reviews')
      .set('Cookie', customer2.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        requestId: completedReq2Id,
        rating: 4,
        comment: 'Good work and polite communication.',
      });
    expect(review2Res.status).toBe(201);

    // Public provider reviews endpoint returns reviews without leaking email or home address
    const publicReviews = await request(app).get(
      `/api/v1/providers/${providerProfileId}/reviews`
    );
    expect(publicReviews.status).toBe(200);
    expect(publicReviews.body.data.items).toHaveLength(2);
    expect(publicReviews.body.data.pagination.total).toBe(2);
    expect(JSON.stringify(publicReviews.body)).not.toContain('alice@example.com');
    expect(JSON.stringify(publicReviews.body)).not.toContain('Private Home Address 77');
    expect(JSON.stringify(publicReviews.body)).not.toContain('0321-5550000');

    // Both GET /providers and GET /providers/:id reflect dynamic SQL groupBy rating summary
    const providerSearchRes = await request(app).get('/api/v1/providers');
    expect(providerSearchRes.status).toBe(200);
    expect(providerSearchRes.body.data.items[0]).toMatchObject({
      id: providerProfileId,
      averageRating: 4.5,
      reviewCount: 2,
    });

    const providerDetail = await request(app).get(`/api/v1/providers/${providerProfileId}`);
    expect(providerDetail.status).toBe(200);
    expect(providerDetail.body.data.provider.averageRating).toBe(4.5);
    expect(providerDetail.body.data.provider.reviewCount).toBe(2);

    // Customer requests endpoint includes the linked review summary
    const mineRes = await request(app)
      .get('/api/v1/requests/mine')
      .set('Cookie', customer1.cookie);
    const completedItem = mineRes.body.data.items.find(
      (r: { id: string }) => r.id === completedReq1Id
    );
    expect(completedItem.review).toMatchObject({
      id: review1Res.body.data.review.id,
      rating: 5,
    });
  });

  it('allows owning customer to edit and delete their review while blocking others (403)', async () => {
    const { customer1, customer2, providerProfileId, completedReq1Id } =
      await setupProviderAndRequests();

    const created = await request(app)
      .post('/api/v1/reviews')
      .set('Cookie', customer1.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({
        requestId: completedReq1Id,
        rating: 3,
        comment: 'Initial review comment.',
      });
    const reviewId = created.body.data.review.id as string;

    // Customer 2 cannot edit or delete Customer 1's review (403)
    const forbiddenEdit = await request(app)
      .patch(`/api/v1/reviews/${reviewId}`)
      .set('Cookie', customer2.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ rating: 1, comment: 'Tampered comment.' });
    expect(forbiddenEdit.status).toBe(403);

    const forbiddenDelete = await request(app)
      .delete(`/api/v1/reviews/${reviewId}`)
      .set('Cookie', customer2.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE);
    expect(forbiddenDelete.status).toBe(403);

    // Customer 1 edits rating to 5
    const editRes = await request(app)
      .patch(`/api/v1/reviews/${reviewId}`)
      .set('Cookie', customer1.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE)
      .send({ rating: 5, comment: 'Updated: excellent follow-up!' });
    expect(editRes.status).toBe(200);
    expect(editRes.body.data.review.rating).toBe(5);

    const afterEditList = await request(app).get('/api/v1/providers');
    expect(afterEditList.body.data.items[0].averageRating).toBe(5);
    expect(afterEditList.body.data.items[0].reviewCount).toBe(1);

    const afterEditDetail = await request(app).get(`/api/v1/providers/${providerProfileId}`);
    expect(afterEditDetail.body.data.provider.averageRating).toBe(5);

    // Customer 1 deletes review -> provider rating resets to null / 0 across list and detail
    const deleteRes = await request(app)
      .delete(`/api/v1/reviews/${reviewId}`)
      .set('Cookie', customer1.cookie)
      .set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE);
    expect(deleteRes.status).toBe(200);

    const afterDeleteList = await request(app).get('/api/v1/providers');
    expect(afterDeleteList.body.data.items[0].averageRating).toBeNull();
    expect(afterDeleteList.body.data.items[0].reviewCount).toBe(0);

    const afterDeleteDetail = await request(app).get(`/api/v1/providers/${providerProfileId}`);
    expect(afterDeleteDetail.body.data.provider.averageRating).toBeNull();
    expect(afterDeleteDetail.body.data.provider.reviewCount).toBe(0);
  });
});
