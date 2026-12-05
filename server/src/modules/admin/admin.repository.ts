import type { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { caseInsensitiveContains } from '../../utils/prismaFilters';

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
  findCategoriesPaginated(
    skip: number,
    take: number
  ): Promise<[AdminCategoryRecord[], number]> {
    return prisma.$transaction([
      prisma.serviceCategory.findMany({
        include: adminCategoryInclude,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip,
        take,
      }),
      prisma.serviceCategory.count(),
    ]);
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

  findProvidersPaginated(
    filters: { q?: string; status: 'ALL' | 'ACTIVE' | 'INACTIVE' },
    skip: number,
    take: number
  ): Promise<[AdminProviderRecord[], number]> {
    const andConditions: Prisma.ProviderProfileWhereInput[] = [];

    if (filters.status === 'ACTIVE') {
      andConditions.push({ activeStatus: true });
    } else if (filters.status === 'INACTIVE') {
      andConditions.push({ activeStatus: false });
    }

    const q = filters.q?.trim();
    if (q) {
      const searchFilter = caseInsensitiveContains(q);
      andConditions.push({
        OR: [
          { user: { name: searchFilter } },
          { user: { email: searchFilter } },
          { serviceArea: searchFilter },
          { category: { name: searchFilter } },
        ],
      });
    }

    const where: Prisma.ProviderProfileWhereInput =
      andConditions.length > 0 ? { AND: andConditions } : {};

    return prisma.$transaction([
      prisma.providerProfile.findMany({
        where,
        include: adminProviderInclude,
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
        skip,
        take,
      }),
      prisma.providerProfile.count({ where }),
    ]);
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
