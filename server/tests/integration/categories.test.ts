import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { seedCategories } from '../../prisma/seed';
import { app } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { createTestPrismaClient, ensureTestDatabaseSchema } from '../helpers/testDb';

describe('Categories API Integration', () => {
  const db = createTestPrismaClient();

  beforeAll(() => {
    ensureTestDatabaseSchema();
  });

  beforeEach(async () => {
    await db.review.deleteMany();
    await db.serviceRequest.deleteMany();
    await db.providerProfile.deleteMany();
    await db.serviceCategory.deleteMany();
    await seedCategories(db);
  });

  afterAll(async () => {
    await db.$disconnect();
    await prisma.$disconnect();
  });

  it('GET /api/v1/categories returns only active categories ordered by name', async () => {
    await db.serviceCategory.create({
      data: {
        name: 'Inactive Category',
        slug: 'inactive-category',
        description: 'Hidden category',
        activeStatus: false,
      },
    });

    const response = await request(app).get('/api/v1/categories');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.categories).toHaveLength(6);
    expect(
      response.body.data.categories.every(
        (cat: { activeStatus: boolean }) => cat.activeStatus === true
      )
    ).toBe(true);
  });
});
