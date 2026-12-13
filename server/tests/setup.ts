import dotenv from 'dotenv';
import { resolveTestDatabaseUrls } from './helpers/testDb';

dotenv.config();

process.env.NODE_ENV = 'test';

const resolved = resolveTestDatabaseUrls();
if (resolved) {
  process.env.HSM_TEST_DB_CONFIGURED = '1';
} else {
  process.env.HSM_TEST_DB_CONFIGURED = '0';
  // Non-connecting fallback so unit tests loading config/env can parse PostgreSQL URLs cleanly.
  process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/hsm_unit_test';
  process.env.DIRECT_URL = process.env.DATABASE_URL;
}

process.env.CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
process.env.JWT_SECRET =
  process.env.JWT_SECRET || 'test-jwt-secret-for-vitest-only-32chars';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
process.env.RESEND_API_KEY = 're_test_key_for_vitest_mock_only';
process.env.EMAIL_FROM = 'Home Service Marketplace <noreply@example.com>';
process.env.PASSWORD_RESET_TTL_MINUTES = process.env.PASSWORD_RESET_TTL_MINUTES || '30';
