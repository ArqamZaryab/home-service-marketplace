import { execSync } from 'node:child_process';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

let schemaSynced = false;

/**
 * Ensures the isolated SQLite test database has the current Prisma schema applied.
 */
export function ensureTestDatabaseSchema(): void {
  if (schemaSynced || process.env.HSM_TEST_DB_READY === '1') {
    return;
  }

  const serverRoot = path.resolve(__dirname, '../..');
  execSync('npx prisma db push --skip-generate --accept-data-loss', {
    cwd: serverRoot,
    env: {
      ...process.env,
      DATABASE_URL: 'file:./test.db',
    },
    stdio: 'pipe',
  });

  schemaSynced = true;
}

export function createTestPrismaClient(): PrismaClient {
  return new PrismaClient({
    datasources: {
      db: {
        url: 'file:./test.db',
      },
    },
  });
}
