import type { PasswordResetToken, User, UserRole } from '@prisma/client';
import { prisma } from '../../config/prisma';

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
  findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email },
    });
  },

  findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id },
    });
  },

  createUser(input: CreateUserRecordInput): Promise<User> {
    return prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone ?? null,
        passwordHash: input.passwordHash,
        role: input.role,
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
        data: { passwordHash: params.passwordHash },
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
