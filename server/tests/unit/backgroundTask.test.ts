import { afterEach, describe, expect, it, vi } from 'vitest';

const waitUntilMock = vi.hoisted(() => vi.fn());
const loggerErrorMock = vi.hoisted(() => vi.fn());

vi.mock('@vercel/functions', () => ({
  waitUntil: waitUntilMock,
}));

vi.mock('../../src/utils/logger', () => ({
  logger: {
    error: loggerErrorMock,
  },
}));

import { runInBackground } from '../../src/utils/backgroundTask';

describe('runInBackground helper', () => {
  const originalVercel = process.env.VERCEL;

  afterEach(() => {
    process.env.VERCEL = originalVercel;
    vi.clearAllMocks();
  });

  it('registers handled promise with waitUntil when VERCEL=1 and logs rejected tasks cleanly', async () => {
    process.env.VERCEL = '1';
    const boom = new Error('SMTP connection timeout');
    const failingTask = Promise.reject(boom);

    runInBackground(failingTask, 'auth.sendPasswordResetEmail');

    expect(waitUntilMock).toHaveBeenCalledTimes(1);
    const passedPromise = waitUntilMock.mock.calls[0][0] as Promise<void>;
    await expect(passedPromise).resolves.toBeUndefined();

    expect(loggerErrorMock).toHaveBeenCalledWith(
      { err: boom, context: 'auth.sendPasswordResetEmail' },
      'Background task failed'
    );
  });

  it('does not call waitUntil outside Vercel while still swallowing and logging errors', async () => {
    delete process.env.VERCEL;
    const boom = new Error('Local send failure');

    runInBackground(Promise.reject(boom), 'auth.localResetEmail');

    expect(waitUntilMock).not.toHaveBeenCalled();
    await Promise.resolve();
    await Promise.resolve();

    expect(loggerErrorMock).toHaveBeenCalledWith(
      { err: boom, context: 'auth.localResetEmail' },
      'Background task failed'
    );
  });
});
