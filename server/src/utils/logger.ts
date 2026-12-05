import pino, { type DestinationStream, type Logger } from 'pino';
import { env, type LogLevel } from '../config/env';

export const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'res.headers["set-cookie"]',
  'authorization',
  'password',
  'passwordHash',
  'token',
  'resetToken',
  'tokenHash',
  'RESEND_API_KEY',
  '*.password',
  '*.passwordHash',
  '*.token',
  '*.resetToken',
  '*.tokenHash',
  '*.RESEND_API_KEY',
];

export interface CreateLoggerOptions {
  level?: LogLevel;
  destination?: DestinationStream;
}

export function createLogger(options: CreateLoggerOptions = {}): Logger {
  const level = options.level ?? env.LOG_LEVEL;
  const baseOptions = {
    level,
    redact: {
      paths: REDACT_PATHS,
      censor: '[REDACTED]',
    },
  };

  if (options.destination) {
    return pino(baseOptions, options.destination);
  }

  return pino(baseOptions);
}

export const logger: Logger = createLogger();
