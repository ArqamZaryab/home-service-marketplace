import type { AvailabilityStatus, Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';

const providerInclude = {
  user: {
    select: {
      name: true,
      accountStatus: true,
    },
  },
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      activeStatus: true,
    },
  },
  reviews: {
    select: {
      rating: true,
    },
  },
} satisfies Prisma.ProviderProfileInclude;

export type ProviderProfileWithRelations = Prisma.ProviderProfileGetPayload<{
  include: typeof providerInclude;
}>;

export interface UpsertProviderProfileRecordData {
  categoryId: string;
  bioDescription: string;
  servicesOffered: string;
  serviceArea: string;
  contactPhone: string;
  availabilityStatus: AvailabilityStatus;
  availabilityNote: string | null;
  activeStatus: boolean;
}

export const providersRepository = {
  findPublicMany(
    where: Prisma.ProviderProfileWhereInput
  ): Promise<ProviderProfileWithRelations[]> {
    return prisma.providerProfile.findMany({
      where,
      include: providerInclude,
      orderBy: [{ updatedAt: 'desc' }],
    });
  },

  findPublicById(id: string): Promise<ProviderProfileWithRelations | null> {
    return prisma.providerProfile.findFirst({
      where: {
        id,
        activeStatus: true,
        serviceArea: { not: '' },
        contactPhone: { not: '' },
        bioDescription: { not: '' },
        servicesOffered: { not: '' },
        user: { accountStatus: 'ACTIVE' },
        category: { activeStatus: true },
      },
      include: providerInclude,
    });
  },

  findByUserId(userId: string): Promise<ProviderProfileWithRelations | null> {
    return prisma.providerProfile.findUnique({
      where: { userId },
      include: providerInclude,
    });
  },

  upsertByUserId(
    userId: string,
    data: UpsertProviderProfileRecordData
  ): Promise<ProviderProfileWithRelations> {
    return prisma.providerProfile.upsert({
      where: { userId },
      create: {
        userId,
        ...data,
      },
      update: data,
      include: providerInclude,
    });
  },
};
