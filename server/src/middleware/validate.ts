import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { ValidationError } from '../utils/errors';

type RequestTarget = 'body' | 'query' | 'params';

/**
 * Validates a request segment (body, query, or params) against a Zod schema
 * and forwards structured field errors to the global error handler.
 */
export function validate(schema: ZodTypeAny, target: RequestTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const fieldErrors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || target,
        message: issue.message,
      }));
      next(new ValidationError('Validation failed.', fieldErrors));
      return;
    }

    req[target] = result.data;
    next();
  };
}
