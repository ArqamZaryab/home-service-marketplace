import { execSync } from 'node:child_process';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { withPostgresConnectionTimeouts } from '../../src/utils/databaseUrl';

dotenv.config();

let schemaSynced = false;

function resolveTestDatabaseUrls(): { databaseUrl: string; directUrl: string } {
  const rawDatabaseUrl = process.env.DATABASE_URL?.trim();
  const databaseUrl =
    !rawDatabaseUrl || rawDatabaseUrl === 'file:./dev.db'
      ? 'file:./test.db'
      : withPostgresConnectionTimeouts(rawDatabaseUrl);
  const directUrl = withPostgresConnectionTimeouts(process.env.DIRECT_URL?.trim() || databaseUrl);
  process.env.DATABASE_URL = databaseUrl;
  process.env.DIRECT_URL = directUrl;

  return { databaseUrl, directUrl };
}

/**
 * Ensures the isolated PostgreSQL test database has the current Prisma schema applied.
 */
export function ensureTestDatabaseSchema(): void {
  if (schemaSynced || process.env.HSM_TEST_DB_READY === '1') {
    return;
  }

  const { databaseUrl, directUrl } = resolveTestDatabaseUrls();
  const serverRoot = path.resolve(__dirname, '../..');

  execSync('npx prisma db push --skip-generate --accept-data-loss', {
    cwd: serverRoot,
    env: {
      ...process.env,
      DATABASE_URL: databaseUrl,
      DIRECT_URL: directUrl,
    },
    stdio: 'pipe',
  });

  schemaSynced = true;
}

export function createTestPrismaClient(): PrismaClient {
  const { databaseUrl } = resolveTestDatabaseUrls();
  return new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
  });
}
