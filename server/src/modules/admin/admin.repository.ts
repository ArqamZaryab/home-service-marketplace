import type { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';

const adminCategoryInclude = {
  _count: {
    select: {
      providerProfiles: true,
    },
  },
} satisfies Prisma.ServiceCategoryInclude;

const adminProviderInclude = {
  user: {
    select: {
      id: true,
      name: true,
      email: true,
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
  _count: {
    select: {
      serviceRequests: true,
      reviews: true,
    },
  },
} satisfies Prisma.ProviderProfileInclude;

export type AdminCategoryRecord = Prisma.ServiceCategoryGetPayload<{
  include: typeof adminCategoryInclude;
}>;

export type AdminProviderRecord = Prisma.ProviderProfileGetPayload<{
  include: typeof adminProviderInclude;
}>;

export const adminRepository = {
  findAllCategories(): Promise<AdminCategoryRecord[]> {
    return prisma.serviceCategory.findMany({
      include: adminCategoryInclude,
      orderBy: [{ name: 'asc' }],
    });
  },

  findCategoryById(id: string): Promise<AdminCategoryRecord | null> {
    return prisma.serviceCategory.findUnique({
      where: { id },
      include: adminCategoryInclude,
    });
  },

  findCategoryConflict(
    name: string | undefined,
    slug: string | undefined,
    excludeId?: string
  ): Promise<AdminCategoryRecord | null> {
    const orConditions: Prisma.ServiceCategoryWhereInput[] = [];
    if (name !== undefined) {
      orConditions.push({ name });
    }
    if (slug !== undefined) {
      orConditions.push({ slug });
    }
    if (orConditions.length === 0) {
      return Promise.resolve(null);
    }

    return prisma.serviceCategory.findFirst({
      where: {
        OR: orConditions,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      include: adminCategoryInclude,
    });
  },

  createCategory(data: {
    name: string;
    slug: string;
    description: string;
    activeStatus: boolean;
  }): Promise<AdminCategoryRecord> {
    return prisma.serviceCategory.create({
      data,
      include: adminCategoryInclude,
    });
  },

  updateCategory(
    id: string,
    data: Prisma.ServiceCategoryUpdateInput
  ): Promise<AdminCategoryRecord> {
    return prisma.serviceCategory.update({
      where: { id },
      data,
      include: adminCategoryInclude,
    });
  },

  findAllProviders(): Promise<AdminProviderRecord[]> {
    return prisma.providerProfile.findMany({
      include: adminProviderInclude,
      orderBy: [{ updatedAt: 'desc' }],
    });
  },

  findProviderById(id: string): Promise<AdminProviderRecord | null> {
    return prisma.providerProfile.findUnique({
      where: { id },
      include: adminProviderInclude,
    });
  },

  updateProviderStatus(id: string, activeStatus: boolean): Promise<AdminProviderRecord> {
    return prisma.providerProfile.update({
      where: { id },
      data: { activeStatus },
      include: adminProviderInclude,
    });
  },
};
