import dotenv from 'dotenv';
import { ensureTestDatabaseSchema } from './helpers/testDb';

export function setup(): void {
  dotenv.config();

  if (process.env.DATABASE_URL && !process.env.DIRECT_URL) {
    process.env.DIRECT_URL = process.env.DATABASE_URL;
  }

  ensureTestDatabaseSchema();
  process.env.HSM_TEST_DB_READY = '1';
}
