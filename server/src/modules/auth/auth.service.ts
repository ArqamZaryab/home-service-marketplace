import crypto from 'node:crypto';
import { env } from '../../config/env';
import { getPublicClientBaseUrl } from '../../config/origins';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  UnauthorizedError,
} from '../../utils/errors';
import { signAccessToken } from '../../utils/jwt';
import { runInBackground } from '../../utils/backgroundTask';
import { mailer } from '../../utils/mailer';
import { hashPassword, verifyPassword } from '../../utils/password';
import { authRepository, type PublicUserRecord } from './auth.repository';
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from './auth.schema';
import type { AuthResponse, PublicUser } from './auth.types';

const GENERIC_PASSWORD_RESET_MESSAGE =
  'If an account with that email exists, a password reset link has been sent.';
const INVALID_OR_EXPIRED_RESET_TOKEN_MESSAGE =
  'This password reset link is invalid, expired, or has already been used.';

function hashResetToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function toPublicUser(user: PublicUserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    accountStatus: user.accountStatus,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthResponse> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = await authRepository.findByEmail(normalizedEmail);

    if (existing) {
      throw new ConflictError('An account with this email already exists.');
    }

    const passwordHash = await hashPassword(input.password);
    const createdUser = await authRepository.createUser({
      name: input.name.trim(),
      email: normalizedEmail,
      phone: input.phone,
      passwordHash,
      role: input.role,
    });

    const token = signAccessToken({
      sub: createdUser.id,
      role: createdUser.role,
      email: createdUser.email,
      tokenVersion: createdUser.tokenVersion,
    });

    return {
      user: toPublicUser(createdUser),
      token,
    };
  },

  async login(input: LoginInput): Promise<AuthResponse> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const user = await authRepository.findByEmail(normalizedEmail);

    if (!user) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const passwordValid = await verifyPassword(input.password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    if (user.accountStatus !== 'ACTIVE') {
      throw new ForbiddenError('Your account is currently suspended.');
    }

    const token = signAccessToken({
      sub: user.id,
      role: user.role,
      email: user.email,
      tokenVersion: user.tokenVersion,
    });

    return {
      user: toPublicUser(user),
      token,
    };
  },

  async logout(userId: string): Promise<void> {
    await authRepository.incrementTokenVersion(userId);
  },

  async verifySessionUser(
    userId: string,
    expectedTokenVersion: number
  ): Promise<PublicUser> {
    const user = await authRepository.findSessionById(userId);
    if (!user || user.tokenVersion !== expectedTokenVersion) {
      throw new UnauthorizedError('Authentication session is no longer valid.');
    }

    if (user.accountStatus !== 'ACTIVE') {
      throw new ForbiddenError('Your account is currently suspended.');
    }

    return toPublicUser(user);
  },

  async getCurrentUser(userId: string): Promise<PublicUser> {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedError('Authentication session is no longer valid.');
    }

    if (user.accountStatus !== 'ACTIVE') {
      throw new ForbiddenError('Your account is currently suspended.');
    }

    return toPublicUser(user);
  },

  async requestPasswordReset(
    input: ForgotPasswordInput
  ): Promise<{ message: string }> {
    mailer.assertConfigured();

    const normalizedEmail = input.email.trim().toLowerCase();
    const user = await authRepository.findByEmail(normalizedEmail);

    if (!user || user.accountStatus !== 'ACTIVE') {
      return { message: GENERIC_PASSWORD_RESET_MESSAGE };
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashResetToken(rawToken);
    const ttlMinutes = env.PASSWORD_RESET_TTL_MINUTES;
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

    const tokenRecord = await authRepository.replaceUserPasswordResetToken(
      user.id,
      tokenHash,
      expiresAt
    );

    const clientBaseUrl = getPublicClientBaseUrl();
    const resetUrl = `${clientBaseUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

    // Dispatch non-blocking so active and non-existent emails return identical 200 responses,
    // while keeping Vercel Functions alive via waitUntil() until email delivery settles.
    runInBackground(
      mailer
        .sendPasswordResetEmail({
          to: user.email,
          recipientName: user.name,
          resetUrl,
          expiresInMinutes: ttlMinutes,
        })
        .catch(async (err) => {
          await authRepository
            .deletePasswordResetTokenById(tokenRecord.id)
            .catch(() => undefined);
          throw err;
        }),
      'auth.sendPasswordResetEmail'
    );

    return { message: GENERIC_PASSWORD_RESET_MESSAGE };
  },

  async resetPassword(input: ResetPasswordInput): Promise<void> {
    const tokenHash = hashResetToken(input.token.trim());
    const tokenRecord = await authRepository.findPasswordResetTokenByHash(tokenHash);
    const now = new Date();

    if (!tokenRecord || tokenRecord.usedAt !== null || tokenRecord.expiresAt <= now) {
      throw new BadRequestError(INVALID_OR_EXPIRED_RESET_TOKEN_MESSAGE);
    }

    if (tokenRecord.user.accountStatus !== 'ACTIVE') {
      throw new ForbiddenError('Your account is currently suspended.');
    }

    const newPasswordHash = await hashPassword(input.newPassword);
    const consumed = await authRepository.consumeResetTokenAndUpdatePassword({
      tokenId: tokenRecord.id,
      userId: tokenRecord.userId,
      passwordHash: newPasswordHash,
      now,
    });

    if (!consumed) {
      throw new BadRequestError(INVALID_OR_EXPIRED_RESET_TOKEN_MESSAGE);
    }
  },
};
