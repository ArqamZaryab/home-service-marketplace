import { app } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { logger } from './utils/logger';
import { isEmailServiceConfigured } from './utils/mailer';

if (env.NODE_ENV !== 'test' && !isEmailServiceConfigured()) {
  logger.warn(
    { env: env.NODE_ENV },
    'Password-reset emails are disabled (missing or placeholder RESEND_API_KEY / EMAIL_FROM).'
  );
}

if (process.env.VERCEL !== '1') {
  const server = app.listen(env.PORT, () => {
    logger.info(
      { port: env.PORT, env: env.NODE_ENV },
      `Server listening on http://localhost:${env.PORT}`
    );
  });

  let isShuttingDown = false;

  async function shutdown(signal: string, exitCode = 0): Promise<void> {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;

    logger.info({ signal }, 'Graceful shutdown initiated');

    const forceExitTimer = setTimeout(() => {
      logger.fatal({ signal }, 'Graceful shutdown timed out; forcing exit');
      process.exit(1);
    }, 10_000);
    forceExitTimer.unref();

    let finalExitCode = exitCode;

    server.close(async (closeErr) => {
      if (closeErr) {
        logger.error({ err: closeErr, signal }, 'Error closing HTTP server');
        finalExitCode = 1;
      }

      try {
        await prisma.$disconnect();
        logger.info({ signal }, 'Graceful shutdown completed');
      } catch (disconnectErr) {
        logger.error(
          { err: disconnectErr, signal },
          'Error disconnecting database during shutdown'
        );
        finalExitCode = 1;
      } finally {
        clearTimeout(forceExitTimer);
        process.exit(finalExitCode);
      }
    });
  }

  process.on('SIGINT', () => void shutdown('SIGINT', 0));
  process.on('SIGTERM', () => void shutdown('SIGTERM', 0));

  process.on('unhandledRejection', (reason) => {
    logger.fatal({ err: reason }, 'Unhandled promise rejection');
    void shutdown('unhandledRejection', 1);
  });

  process.on('uncaughtException', (err) => {
    logger.fatal({ err }, 'Uncaught exception');
    void shutdown('uncaughtException', 1);
  });
}

export default app;
