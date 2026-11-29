import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { ensureTestDatabaseSchema } from '../helpers/testDb';

describe('API Health & Error Envelope Integration', () => {
  beforeAll(() => {
    ensureTestDatabaseSchema();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('GET /api/v1/health returns 200 and confirms database connectivity', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Service is healthy.');
    expect(response.body.data).toMatchObject({
      status: 'ok',
      database: 'connected',
    });
    expect(typeof response.body.data.timestamp).toBe('string');
  });

  it('returns standardized 404 JSON envelope for unknown routes', async () => {
    const response = await request(app).get('/api/v1/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: 'Route GET /api/v1/does-not-exist not found.',
    });
  });
});
