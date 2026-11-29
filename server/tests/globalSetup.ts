import { ensureTestDatabaseSchema } from './helpers/testDb';

export function setup(): void {
  ensureTestDatabaseSchema();
  process.env.HSM_TEST_DB_READY = '1';
}
