process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'file:./test.db';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.JWT_SECRET = 'test-jwt-secret-for-vitest-only-32chars';
process.env.JWT_EXPIRES_IN = '1h';
process.env.RESEND_API_KEY = 're_test_key_for_vitest_mock_only';
process.env.EMAIL_FROM = 'Home Service Marketplace <noreply@example.com>';
process.env.PASSWORD_RESET_TTL_MINUTES = '30';
