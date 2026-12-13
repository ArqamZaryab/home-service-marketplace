import { execSync } from 'node:child_process';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { withPostgresConnectionTimeouts } from '../../src/utils/databaseUrl';

dotenv.config();

let schemaSynced = false;

export function isPostgresConnectionUrl(url: string | undefined): url is string {
  if (!url) {
    return false;
  }
  const trimmed = url.trim();
  return (
    trimmed.startsWith('postgres://') ||
    trimmed.startsWith('postgresql://') ||
    trimmed.startsWith('prisma+postgres://')
  );
}

export function resolveTestDatabaseUrls(): { databaseUrl: string; directUrl: string } | null {
  const rawDatabaseUrl =
    process.env.TEST_DATABASE_URL?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    process.env.POSTGRES_URL?.trim();

  if (!isPostgresConnectionUrl(rawDatabaseUrl)) {
    return null;
  }

  const databaseUrl = withPostgresConnectionTimeouts(rawDatabaseUrl);
  const rawDirectUrl =
    process.env.DIRECT_URL?.trim() ||
    process.env.POSTGRES_URL_NON_POOLING?.trim() ||
    databaseUrl;
  const directUrl = withPostgresConnectionTimeouts(rawDirectUrl);

  process.env.DATABASE_URL = databaseUrl;
  process.env.DIRECT_URL = directUrl;

  return { databaseUrl, directUrl };
}

/**
 * Ensures the PostgreSQL test database has the current Prisma schema applied.
 */
export function ensureTestDatabaseSchema(): void {
  if (schemaSynced || process.env.HSM_TEST_DB_READY === '1') {
    return;
  }

  if (process.env.HSM_TEST_DB_CONFIGURED !== '1') {
    throw new Error(
      'PostgreSQL TEST_DATABASE_URL or DATABASE_URL is required to run database integration tests.'
    );
  }

  const resolved = resolveTestDatabaseUrls();
  if (!resolved) {
    throw new Error(
      'PostgreSQL TEST_DATABASE_URL or DATABASE_URL is required to run database integration tests.'
    );
  }

  const serverRoot = path.resolve(__dirname, '../..');

  execSync('npx prisma db push --skip-generate --accept-data-loss', {
    cwd: serverRoot,
    env: {
      ...process.env,
      DATABASE_URL: resolved.databaseUrl,
      DIRECT_URL: resolved.directUrl,
    },
    stdio: 'pipe',
  });

  schemaSynced = true;
}

export function createTestPrismaClient(): PrismaClient {
  if (process.env.HSM_TEST_DB_CONFIGURED !== '1') {
    throw new Error(
      'PostgreSQL TEST_DATABASE_URL or DATABASE_URL is required to run database integration tests.'
    );
  }

  const resolved = resolveTestDatabaseUrls();
  if (!resolved) {
    throw new Error(
      'PostgreSQL TEST_DATABASE_URL or DATABASE_URL is required to run database integration tests.'
    );
  }

  return new PrismaClient({
    datasources: {
      db: {
        url: resolved.databaseUrl,
      },
    },
  });
}
