import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CORE_CATEGORIES, seedAdminUser, seedCategories } from '../../prisma/seed';
import { createTestPrismaClient, ensureTestDatabaseSchema } from '../helpers/testDb';

describe('Database Seed Verification', () => {
  const prisma = createTestPrismaClient();

  beforeAll(async () => {
    ensureTestDatabaseSchema();
    await prisma.review.deleteMany();
    await prisma.serviceRequest.deleteMany();
    await prisma.providerProfile.deleteMany();
    await prisma.passwordResetToken.deleteMany();
    await prisma.user.deleteMany();
    await prisma.serviceCategory.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('creates the six core service categories and remains idempotent across repeated runs', async () => {
    const firstCount = await seedCategories(prisma);
    expect(firstCount).toBe(6);

    const secondCount = await seedCategories(prisma);
    expect(secondCount).toBe(6);

    const categories = await prisma.serviceCategory.findMany({
      orderBy: { name: 'asc' },
    });

    expect(categories).toHaveLength(6);
    expect(categories.map((c) => c.slug).sort()).toEqual(
      CORE_CATEGORIES.map((c) => c.slug).sort()
    );
    expect(categories.every((c) => c.activeStatus)).toBe(true);
  });

  it('creates an initial ADMIN user idempotently via seedAdminUser', async () => {
    const firstAdmin = await seedAdminUser(prisma);
    const secondAdmin = await seedAdminUser(prisma);

    expect(firstAdmin.id).toBe(secondAdmin.id);
    expect(firstAdmin.email).toBe(
      (process.env.ADMIN_SEED_EMAIL ?? 'admin@homeservice.local').trim().toLowerCase()
    );

    const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
    expect(admins).toHaveLength(1);
    expect(admins[0].accountStatus).toBe('ACTIVE');
  });
});
