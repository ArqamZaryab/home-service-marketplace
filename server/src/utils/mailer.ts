import { Resend } from 'resend';
import { env } from '../config/env';
import { ServiceUnavailableError } from './errors';
import { logger } from './logger';

export interface SendPasswordResetEmailParams {
  to: string;
  recipientName: string;
  resetUrl: string;
  expiresInMinutes: number;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isEmailServiceConfigured(): boolean {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.EMAIL_FROM?.trim();

  if (!apiKey || !from) {
    return false;
  }

  if (apiKey.includes('replace_with') || from.includes('yourdomain.com')) {
    return false;
  }

  return true;
}

export const mailer = {
  /**
   * Checks that Resend credentials and sender identity are configured before attempting reset flows.
   */
  assertConfigured(): void {
    if (!isEmailServiceConfigured()) {
      if (env.NODE_ENV !== 'test') {
        logger.error(
          'Password reset email service is not configured. Set RESEND_API_KEY and EMAIL_FROM in server/.env.'
        );
      }
      throw new ServiceUnavailableError(
        'Password reset is currently unavailable. Please contact support.'
      );
    }
  },

  async sendPasswordResetEmail(params: SendPasswordResetEmailParams): Promise<void> {
    this.assertConfigured();

    const resend = new Resend(env.RESEND_API_KEY);
    const safeName = escapeHtml(params.recipientName);
    const safeUrl = escapeHtml(params.resetUrl);

    const { error } = await resend.emails.send({
      from: env.EMAIL_FROM as string,
      to: params.to,
      subject: 'Reset your Home Service Marketplace password',
      text: [
        `Hello ${params.recipientName},`,
        '',
        'We received a request to reset your Home Service Marketplace password.',
        `Reset your password using this link (valid for ${params.expiresInMinutes} minutes):`,
        params.resetUrl,
        '',
        'If you did not request a password reset, you can safely ignore this email.',
      ].join('\n'),
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #0f172a; max-width: 560px;">
          <h2 style="margin-bottom: 12px;">Password Reset Request</h2>
          <p>Hello ${safeName},</p>
          <p>We received a request to reset your Home Service Marketplace password.</p>
          <p style="margin: 20px 0;">
            <a href="${safeUrl}" style="display: inline-block; background: #1d4ed8; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-weight: 600;">
              Reset Password
            </a>
          </p>
          <p>This link expires in ${params.expiresInMinutes} minutes and can only be used once.</p>
          <p style="color: #475569; font-size: 13px;">If you did not request a password reset, you can safely ignore this email.</p>
        </div>
      `,
    });

    if (error) {
      if (env.NODE_ENV !== 'test') {
        logger.error(
          { errorName: error.name, errorMessage: error.message },
          'Resend password reset delivery failed'
        );
      }
      throw new ServiceUnavailableError(
        'Unable to send password reset email right now. Please try again later.'
      );
    }
  },
};
