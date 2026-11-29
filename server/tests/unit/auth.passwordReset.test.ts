import { afterEach, describe, expect, it } from 'vitest';
import { env } from '../../src/config/env';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../../src/modules/auth/auth.schema';
import { ServiceUnavailableError } from '../../src/utils/errors';
import { isEmailServiceConfigured, mailer } from '../../src/utils/mailer';

describe('Password Reset Validation & Mailer Config Unit Tests', () => {
  const originalKey = env.RESEND_API_KEY;
  const originalFrom = env.EMAIL_FROM;

  afterEach(() => {
    env.RESEND_API_KEY = originalKey;
    env.EMAIL_FROM = originalFrom;
  });

  it('validates forgotPasswordSchema and resetPasswordSchema', () => {
    const validForgot = forgotPasswordSchema.safeParse({
      email: '  Alice@Example.COM ',
    });
    expect(validForgot.success).toBe(true);
    if (validForgot.success) {
      expect(validForgot.data.email).toBe('alice@example.com');
    }

    expect(forgotPasswordSchema.safeParse({ email: 'not-an-email' }).success).toBe(false);

    expect(
      resetPasswordSchema.safeParse({
        token: '',
        newPassword: 'Password123',
      }).success
    ).toBe(false);

    expect(
      resetPasswordSchema.safeParse({
        token: 'abc123token',
        newPassword: 'short',
      }).success
    ).toBe(false);

    expect(
      resetPasswordSchema.safeParse({
        token: 'abc123token',
        newPassword: 'NewPassword123',
      }).success
    ).toBe(true);
  });

  it('detects missing or placeholder Resend config and throws ServiceUnavailableError', () => {
    env.RESEND_API_KEY = undefined;
    env.EMAIL_FROM = undefined;
    expect(isEmailServiceConfigured()).toBe(false);
    expect(() => mailer.assertConfigured()).toThrow(ServiceUnavailableError);

    env.RESEND_API_KEY = 're_replace_with_your_resend_api_key';
    env.EMAIL_FROM = 'Home Service Marketplace <no-reply@yourdomain.com>';
    expect(isEmailServiceConfigured()).toBe(false);

    env.RESEND_API_KEY = 're_real_key_value';
    env.EMAIL_FROM = 'Home Service Marketplace <noreply@example.com>';
    expect(isEmailServiceConfigured()).toBe(true);
    expect(() => mailer.assertConfigured()).not.toThrow();
  });
});
