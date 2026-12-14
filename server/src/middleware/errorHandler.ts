import { Prisma } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';
import { sendError } from '../utils/response';

/**
 * Global Express error-to-JSON translator enforcing the standard error envelope.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode, err.errors);
    return;
  }

  if (err instanceof ZodError) {
    const fieldErrors = err.issues.map((issue) => ({
      field: issue.path.join('.') || 'request',
      message: issue.message,
    }));
    sendError(res, 'Validation failed.', 400, fieldErrors);
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    sendError(res, 'Invalid JSON request body.', 400);
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      sendError(res, 'Resource conflict.', 409);
      return;
    }
    if (err.code === 'P2025') {
      sendError(res, 'Requested resource was not found.', 404);
      return;
    }
    if (err.code === 'P2003') {
      sendError(res, 'Invalid resource reference.', 400);
      return;
    }
    if (err.code === 'P2021' || err.code === 'P2022') {
      sendError(
        res,
        'Database schema is not initialized yet. Run schema push and seed.',
        503
      );
      return;
    }
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    sendError(res, 'Unable to connect to the database. Verify database configuration.', 503);
    return;
  }

  if (process.env.NODE_ENV !== 'test') {
    const log = req.log ?? logger;
    log.error({ err, requestId: req.id }, 'Unhandled request error');
  }

  sendError(res, 'An unexpected internal error occurred.', 500);
}
