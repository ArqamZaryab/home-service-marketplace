import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const optionalTrimmedString = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

export const LOG_LEVELS = [
  'fatal',
  'error',
  'warn',
  'info',
  'debug',
  'trace',
  'silent',
] as const;

export type LogLevel = (typeof LOG_LEVELS)[number];

const PLACEHOLDER_SECRET_SUBSTRINGS = [
  'change-me',
  'changeme',
  'your-secret',
  'dev-secret',
  'placeholder',
  'example',
  'replace-with',
];

const RUNTIME_DATABASE_URL_KEYS = [
  'DATABASE_URL_POOLED',
  'POSTGRES_PRISMA_URL',
  'DATABASE_URL',
  'POSTGRES_URL',
  'PRISMA_DATABASE_URL',
] as const;

const PREFIXED_RUNTIME_DATABASE_SUFFIXES = [
  '_DATABASE_URL_POOLED',
  '_POSTGRES_PRISMA_URL',
  '_DATABASE_URL',
  '_POSTGRES_URL',
  '_PRISMA_DATABASE_URL',
] as const;

function isSupportedDatabaseUrl(value: string | undefined): value is string {
  if (!value) {
    return false;
  }
  const trimmed = value.trim();
  return (
    trimmed.startsWith('postgres://') ||
    trimmed.startsWith('postgresql://') ||
    trimmed.startsWith('prisma+postgres://') ||
    trimmed.startsWith('file:')
  );
}

function emptyToUndefined(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

export function resolveRuntimeDatabaseUrl(rawEnv: NodeJS.ProcessEnv): string | undefined {
  for (const key of RUNTIME_DATABASE_URL_KEYS) {
    const value = emptyToUndefined(rawEnv[key]);
    if (value) {
      return value;
    }
  }

  for (const suffix of PREFIXED_RUNTIME_DATABASE_SUFFIXES) {
    for (const [key, value] of Object.entries(rawEnv)) {
      const candidate = emptyToUndefined(value);
      if (key.toUpperCase().endsWith(suffix) && isSupportedDatabaseUrl(candidate)) {
        return candidate;
      }
    }
  }

  return undefined;
}

const rawEnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(5000),
    DATABASE_URL: z
      .string()
      .trim()
      .min(
        1,
        'Database connection string is required (DATABASE_URL, DATABASE_URL_POOLED, POSTGRES_PRISMA_URL, or POSTGRES_URL).'
      ),
    DIRECT_URL: optionalTrimmedString,
    CLIENT_ORIGIN: z
      .string()
      .min(1)
      .default('http://localhost:5173')
      .refine((value) => value.trim() !== '*', {
        message: "CLIENT_ORIGIN cannot be wildcard '*'.",
      }),
    JWT_SECRET: z
      .string()
      .min(32, 'JWT_SECRET must be at least 32 characters'),
    JWT_EXPIRES_IN: z.string().min(1).default('7d'),
    RESEND_API_KEY: optionalTrimmedString,
    EMAIL_FROM: optionalTrimmedString,
    PASSWORD_RESET_TTL_MINUTES: z.coerce.number().int().positive().default(30),
    LOG_LEVEL: z.enum(LOG_LEVELS).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV !== 'production') {
      return;
    }

    const lowerSecret = data.JWT_SECRET.toLowerCase();
    if (
      PLACEHOLDER_SECRET_SUBSTRINGS.some((fragment) =>
        lowerSecret.includes(fragment)
      )
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['JWT_SECRET'],
        message:
          'JWT_SECRET cannot use a placeholder or example value when NODE_ENV=production.',
      });
    }
  });

export interface EnvConfig {
  NODE_ENV: 'development' | 'test' | 'production';
  PORT: number;
  DATABASE_URL: string;
  DIRECT_URL?: string;
  CLIENT_ORIGIN: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  PASSWORD_RESET_TTL_MINUTES: number;
  LOG_LEVEL: LogLevel;
}

export function parseEnv(rawEnv: NodeJS.ProcessEnv): EnvConfig {
  const resolvedDatabaseUrl = resolveRuntimeDatabaseUrl(rawEnv);
  const resolvedDirectUrl =
    emptyToUndefined(rawEnv.DIRECT_URL) ||
    emptyToUndefined(rawEnv.POSTGRES_URL_NON_POOLING) ||
    (emptyToUndefined(rawEnv.DATABASE_URL_POOLED)
      ? emptyToUndefined(rawEnv.DATABASE_URL)
      : undefined);

  const normalizedEnv: NodeJS.ProcessEnv = {
    ...rawEnv,
    PORT: emptyToUndefined(rawEnv.PORT),
    CLIENT_ORIGIN: emptyToUndefined(rawEnv.CLIENT_ORIGIN),
    JWT_EXPIRES_IN: emptyToUndefined(rawEnv.JWT_EXPIRES_IN),
    PASSWORD_RESET_TTL_MINUTES: emptyToUndefined(rawEnv.PASSWORD_RESET_TTL_MINUTES),
    LOG_LEVEL: emptyToUndefined(rawEnv.LOG_LEVEL),
    DATABASE_URL: resolvedDatabaseUrl ?? emptyToUndefined(rawEnv.DATABASE_URL) ?? '',
    ...(resolvedDirectUrl ? { DIRECT_URL: resolvedDirectUrl } : {}),
  };

  const parsed = rawEnvSchema.safeParse(normalizedEnv);

  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }

  return {
    ...parsed.data,
    LOG_LEVEL:
      parsed.data.LOG_LEVEL ??
      (parsed.data.NODE_ENV === 'test' ? 'silent' : 'info'),
  };
}

export const env: EnvConfig = parseEnv(process.env);
