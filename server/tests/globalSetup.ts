import dotenv from 'dotenv';
import { ensureTestDatabaseSchema } from './helpers/testDb';

export function setup(): void {
  dotenv.config();

  // Always isolate Vitest runs from the user's development database (file:./dev.db).
  process.env.DATABASE_URL = 'file:./test.db';
  process.env.DIRECT_URL = 'file:./test.db';

  ensureTestDatabaseSchema();
  process.env.HSM_TEST_DB_READY = '1';
}
