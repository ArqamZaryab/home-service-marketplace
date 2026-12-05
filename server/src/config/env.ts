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

const rawEnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(5000),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
    DIRECT_URL: z.string().min(1).optional(),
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

    if (!data.RESEND_API_KEY) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['RESEND_API_KEY'],
        message: 'RESEND_API_KEY is required when NODE_ENV=production.',
      });
    }

    if (!data.EMAIL_FROM) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['EMAIL_FROM'],
        message: 'EMAIL_FROM is required when NODE_ENV=production.',
      });
    }

    if (
      data.DATABASE_URL.includes('-pooler') &&
      (!data.DIRECT_URL || data.DIRECT_URL.trim().length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['DIRECT_URL'],
        message:
          'DIRECT_URL is required in production when DATABASE_URL uses a pooled Neon endpoint (-pooler).',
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
  const parsed = rawEnvSchema.safeParse(rawEnv);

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
