import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { withPostgresConnectionTimeouts } from '../src/utils/databaseUrl';
import { hashPassword } from '../src/utils/password';

export interface SeedCategoryInput {
  name: string;
  slug: string;
  description: string;
}

export interface SeedAdminResult {
  id: string;
  email: string;
  name: string;
}

export const CORE_CATEGORIES: readonly SeedCategoryInput[] = [
  {
    name: 'Plumbing',
    slug: 'plumbing',
    description: 'Pipe repairs, leak detection, tap installation, and drain maintenance.',
  },
  {
    name: 'Electrical Work',
    slug: 'electrical-work',
    description: 'Wiring, circuit breakers, lighting installation, and electrical troubleshooting.',
  },
  {
    name: 'Carpentry',
    slug: 'carpentry',
    description: 'Custom woodwork, furniture assembly, door fitting, and cabinet repairs.',
  },
  {
    name: 'Painting',
    slug: 'painting',
    description: 'Interior and exterior wall painting, surface prep, and finishing.',
  },
  {
    name: 'Cleaning',
    slug: 'cleaning',
    description: 'Deep home cleaning, kitchen and bathroom sanitization, and routine upkeep.',
  },
  {
    name: 'Repairs',
    slug: 'repairs',
    description: 'General home maintenance, appliance fixes, and handyman tasks.',
  },
];

/**
 * Idempotently seeds the six core service categories defined in the SRS & M0 plan.
 */
export async function seedCategories(prisma: PrismaClient): Promise<number> {
  for (const category of CORE_CATEGORIES) {
    await prisma.serviceCategory.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        activeStatus: true,
      },
      create: {
        name: category.name,
        slug: category.slug,
        description: category.description,
        activeStatus: true,
      },
    });
  }

  return CORE_CATEGORIES.length;
}

/**
 * Idempotently seeds the initial ADMIN account (G-10).
 * No public admin registration route exists.
 */
export async function seedAdminUser(prisma: PrismaClient): Promise<SeedAdminResult> {
  const email = (process.env.ADMIN_SEED_EMAIL ?? 'admin@homeservice.local').trim().toLowerCase();
  const name = (process.env.ADMIN_SEED_NAME ?? 'Platform Admin').trim();
  const password = process.env.ADMIN_SEED_PASSWORD ?? 'Admin@12345';
  const passwordHash = await hashPassword(password);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
    },
    create: {
      name,
      email,
      passwordHash,
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
    },
    select: {
      id: true,
      email: true,
      name: true,
    },
  });

  return admin;
}

async function main(): Promise<void> {
  const databaseUrl =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL_POOLED ||
    process.env.POSTGRES_PRISMA_URL;
  const prisma = new PrismaClient(
    databaseUrl
      ? { datasources: { db: { url: withPostgresConnectionTimeouts(databaseUrl) } } }
      : undefined
  );
  try {
    const count = await seedCategories(prisma);
    const admin = await seedAdminUser(prisma);
    console.log(`Seeded ${count} core service categories and admin user (${admin.email}).`);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error('Database seed failed:', error);
    process.exit(1);
  });
}
