import type { NextFunction, Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { errorHandler } from '../../src/middleware/errorHandler';
import { validate } from '../../src/middleware/validate';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../../src/utils/errors';

function createMockResponse() {
  const res = {
    statusCode: 200,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe('Error Utilities & Middleware', () => {
  it('maps domain error classes to expected HTTP status codes', () => {
    expect(new BadRequestError().statusCode).toBe(400);
    expect(new ValidationError().statusCode).toBe(400);
    expect(new UnauthorizedError().statusCode).toBe(401);
    expect(new ForbiddenError().statusCode).toBe(403);
    expect(new NotFoundError().statusCode).toBe(404);
    expect(new ConflictError().statusCode).toBe(409);
  });

  it('formats AppError and unexpected errors into standard JSON envelope', () => {
    const req = {} as Request;
    const next = vi.fn() as NextFunction;

    const validationRes = createMockResponse();
    errorHandler(
      new ValidationError('Validation failed.', [
        { field: 'email', message: 'Valid email is required.' },
      ]),
      req,
      validationRes as unknown as Response,
      next
    );
    expect(validationRes.statusCode).toBe(400);
    expect(validationRes.body).toEqual({
      success: false,
      message: 'Validation failed.',
      errors: [{ field: 'email', message: 'Valid email is required.' }],
    });

    const unexpectedRes = createMockResponse();
    errorHandler(
      new Error('Sensitive internal trace'),
      req,
      unexpectedRes as unknown as Response,
      next
    );
    expect(unexpectedRes.statusCode).toBe(500);
    expect(unexpectedRes.body).toEqual({
      success: false,
      message: 'An unexpected internal error occurred.',
    });
  });

  it('validate middleware forwards structured field errors on invalid input', () => {
    const schema = z.object({
      name: z.string().min(2, 'Name must be at least 2 characters.'),
    });
    const middleware = validate(schema, 'body');
    const next = vi.fn();

    middleware(
      { body: { name: 'A' } } as Request,
      {} as Response,
      next as unknown as NextFunction
    );

    expect(next).toHaveBeenCalledTimes(1);
    const forwardedError = next.mock.calls[0][0];
    expect(forwardedError).toBeInstanceOf(ValidationError);
    expect(forwardedError.errors).toEqual([
      { field: 'name', message: 'Name must be at least 2 characters.' },
    ]);
  });
});
