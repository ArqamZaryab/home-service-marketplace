import { Writable } from 'node:stream';
import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { app } from '../../src/app';
import { createLogger } from '../../src/utils/logger';
import { ensureTestDatabaseSchema } from '../helpers/testDb';

describe('Request IDs & Logger Redaction (M6 Batch 4)', () => {
  beforeAll(() => {
    ensureTestDatabaseSchema();
  });

  it('generates an X-Request-Id header when absent and echoes valid incoming X-Request-Id headers', async () => {
    const generatedRes = await request(app).get('/api/v1/health');
    expect(generatedRes.status).toBe(200);
    expect(generatedRes.headers['x-request-id']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );

    const echoedRes = await request(app)
      .get('/api/v1/health')
      .set('X-Request-Id', 'req-test-123');
    expect(echoedRes.status).toBe(200);
    expect(echoedRes.headers['x-request-id']).toBe('req-test-123');

    // Unsafe / invalid incoming request ID is replaced cleanly
    const sanitizedRes = await request(app)
      .get('/api/v1/health')
      .set('X-Request-Id', 'bad header value with spaces!@#');
    expect(sanitizedRes.status).toBe(200);
    expect(sanitizedRes.headers['x-request-id']).not.toContain('bad header');
  });

  it('redacts sensitive fields such as authorization headers, passwords, and tokens from Pino logs', () => {
    const lines: string[] = [];
    const destination = new Writable({
      write(chunk, _encoding, callback) {
        lines.push(chunk.toString('utf8'));
        callback();
      },
    });

    const streamLogger = createLogger({ level: 'info', destination });

    streamLogger.info(
      {
        req: {
          headers: {
            authorization: 'Bearer super-secret-jwt-value',
            cookie: 'session=secret-cookie',
          },
        },
        password: 'PlainTextPassword123',
        user: {
          password: 'NestedPassword456',
          token: 'raw-reset-token-secret',
        },
      },
      'Redaction verification event'
    );

    const serialized = lines.join('');
    expect(serialized).toContain('[REDACTED]');
    expect(serialized).not.toContain('super-secret-jwt-value');
    expect(serialized).not.toContain('secret-cookie');
    expect(serialized).not.toContain('PlainTextPassword123');
    expect(serialized).not.toContain('NestedPassword456');
    expect(serialized).not.toContain('raw-reset-token-secret');
  });
});
