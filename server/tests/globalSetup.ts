import dotenv from 'dotenv';
import { ensureTestDatabaseSchema, resolveTestDatabaseUrls } from './helpers/testDb';

export function setup(): void {
  dotenv.config();

  const resolved = resolveTestDatabaseUrls();
  if (!resolved) {
    // Allow unit-only test runs (tests/unit) when no local PostgreSQL URL is configured.
    process.env.HSM_TEST_DB_CONFIGURED = '0';
    return;
  }

  process.env.HSM_TEST_DB_CONFIGURED = '1';
  ensureTestDatabaseSchema();
  process.env.HSM_TEST_DB_READY = '1';
}
