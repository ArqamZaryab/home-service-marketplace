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
} satisfies Prisma.ProviderProfileInclude;

export type ProviderProfileWithRelations = Prisma.ProviderProfileGetPayload<{
  include: typeof providerInclude;
}>;

export interface ProviderRatingStats {
  averageRating: number;
  reviewCount: number;
}

export interface UpsertProviderProfileRecordData {
  categoryId: string;
  bioDescription: string;
  servicesOffered: string;
  serviceArea: string;
  contactPhone: string;
  availabilityStatus: AvailabilityStatus;
  availabilityNote: string | null;
}

export const providersRepository = {
  async findPublicPaginated(
    where: Prisma.ProviderProfileWhereInput,
    skip: number,
    take: number
  ): Promise<[ProviderProfileWithRelations[], number]> {
    const providers = await prisma.providerProfile.findMany({
      where,
      include: providerInclude,
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      skip,
      take,
    });

    // Skip the redundant COUNT query when page 1 already contains fewer rows than the page limit.
    const total =
      skip === 0 && providers.length < take
        ? providers.length
        : await prisma.providerProfile.count({ where });

    return [providers, total];
  },

  async getRatingStatsByProviderIds(
    providerIds: string[]
  ): Promise<Map<string, ProviderRatingStats>> {
    const statsMap = new Map<string, ProviderRatingStats>();
    if (providerIds.length === 0) {
      return statsMap;
    }

    const grouped = await prisma.review.groupBy({
      by: ['providerId'],
      where: { providerId: { in: providerIds } },
      _avg: { rating: true },
      _count: { rating: true },
    });

    for (const row of grouped) {
      const reviewCount = row._count.rating;
      const avg = row._avg.rating;
      statsMap.set(row.providerId, {
        averageRating: avg !== null ? Math.round(avg * 10) / 10 : 0,
        reviewCount,
      });
    }

    return statsMap;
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
