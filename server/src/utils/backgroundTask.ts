import { waitUntil } from '@vercel/functions';
import { logger } from './logger';

/**
 * Executes an async side-effect without blocking HTTP responses, registering it with
 * Vercel's waitUntil() when running inside a Vercel Function so it settles before freeze.
 */
export function runInBackground(task: Promise<unknown>, context: string): void {
  const handledPromise = task.catch((err: unknown) => {
    logger.error({ err, context }, 'Background task failed');
  });

  if (process.env.VERCEL === '1') {
    waitUntil(handledPromise);
  }
}
