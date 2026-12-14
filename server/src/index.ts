import express, { type Express } from 'express';

function sanitizeStartupDiagnostic(raw: string): string {
  return raw
    .replace(/(postgres(?:ql)?|prisma\+postgres):\/\/[^\s'"`]+/gi, '$1://[REDACTED]')
    .replace(/(jwt[_-]?secret\s*[:=]\s*)[^\s,;]+/gi, '$1[REDACTED]');
}

let exportedApp: Express;

try {
  // Use literal CommonJS requires so Vercel bundler traces dependencies while catching cold-start errors safely.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { app } = require('./app') as typeof import('./app');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { env } = require('./config/env') as typeof import('./config/env');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { prisma } = require('./config/prisma') as typeof import('./config/prisma');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { logger } = require('./utils/logger') as typeof import('./utils/logger');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { isEmailServiceConfigured } = require('./utils/mailer') as typeof import('./utils/mailer');

  exportedApp = app;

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

    const shutdown = async (signal: string, exitCode = 0): Promise<void> => {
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
    };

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
} catch (startupError: unknown) {
  if (process.env.VERCEL !== '1') {
    throw startupError;
  }

  console.error('[server:startup-failed]', startupError);

  const errorName = startupError instanceof Error ? startupError.name : 'StartupError';
  const rawMessage =
    startupError instanceof Error ? startupError.message : 'Unknown initialization error';
  const safeMessage = sanitizeStartupDiagnostic(rawMessage);

  const fallbackApp = express();
  fallbackApp.use((_req, res) => {
    res.status(500).json({
      success: false,
      message: `Server startup failed: ${safeMessage}`,
      data: {
        status: 'error',
        errorName,
        detail: safeMessage,
      },
    });
  });

  exportedApp = fallbackApp;
}

export default exportedApp;
