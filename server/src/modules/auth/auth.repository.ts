import type { PasswordResetToken, Prisma, User, UserRole } from '@prisma/client';
import { prisma } from '../../config/prisma';

export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  accountStatus: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export const authSessionUserSelect = {
  ...publicUserSelect,
  tokenVersion: true,
} satisfies Prisma.UserSelect;

export type PublicUserRecord = Prisma.UserGetPayload<{
  select: typeof publicUserSelect;
}>;

export type AuthSessionUserRecord = Prisma.UserGetPayload<{
  select: typeof authSessionUserSelect;
}>;

export interface CreateUserRecordInput {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: UserRole;
}

export interface PasswordResetTokenWithUser extends PasswordResetToken {
  user: {
    id: string;
    accountStatus: User['accountStatus'];
  };
}

export const authRepository = {
  /**
   * Fetches full User (including passwordHash) strictly for login credential verification.
   */
  findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email },
    });
  },

  findById(id: string): Promise<PublicUserRecord | null> {
    return prisma.user.findUnique({
      where: { id },
      select: publicUserSelect,
    });
  },

  findSessionById(id: string): Promise<AuthSessionUserRecord | null> {
    return prisma.user.findUnique({
      where: { id },
      select: authSessionUserSelect,
    });
  },

  createUser(input: CreateUserRecordInput): Promise<AuthSessionUserRecord> {
    return prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone ?? null,
        passwordHash: input.passwordHash,
        role: input.role,
      },
      select: authSessionUserSelect,
    });
  },

  async incrementTokenVersion(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: {
        tokenVersion: { increment: 1 },
      },
    });
  },

  replaceUserPasswordResetToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date
  ): Promise<PasswordResetToken> {
    return prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.deleteMany({
        where: {
          userId,
          usedAt: null,
        },
      });

      return tx.passwordResetToken.create({
        data: {
          userId,
          tokenHash,
          expiresAt,
        },
      });
    });
  },

  async deletePasswordResetTokenById(id: string): Promise<void> {
    await prisma.passwordResetToken.deleteMany({
      where: { id },
    });
  },

  findPasswordResetTokenByHash(
    tokenHash: string
  ): Promise<PasswordResetTokenWithUser | null> {
    return prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            accountStatus: true,
          },
        },
      },
    });
  },

  consumeResetTokenAndUpdatePassword(params: {
    tokenId: string;
    userId: string;
    passwordHash: string;
    now: Date;
  }): Promise<boolean> {
    return prisma.$transaction(async (tx) => {
      const updatedToken = await tx.passwordResetToken.updateMany({
        where: {
          id: params.tokenId,
          usedAt: null,
          expiresAt: { gt: params.now },
        },
        data: {
          usedAt: params.now,
        },
      });

      if (updatedToken.count !== 1) {
        return false;
      }

      await tx.user.update({
        where: { id: params.userId },
        data: {
          passwordHash: params.passwordHash,
          tokenVersion: { increment: 1 },
        },
      });

      await tx.passwordResetToken.deleteMany({
        where: {
          userId: params.userId,
          usedAt: null,
        },
      });

      return true;
    });
  },
};
