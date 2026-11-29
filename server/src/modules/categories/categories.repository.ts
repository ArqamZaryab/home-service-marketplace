import type { ServiceCategory } from '@prisma/client';
import { prisma } from '../../config/prisma';

export const categoriesRepository = {
  findAllActive(): Promise<ServiceCategory[]> {
    return prisma.serviceCategory.findMany({
      where: { activeStatus: true },
      orderBy: { name: 'asc' },
    });
  },

  findActiveById(id: string): Promise<ServiceCategory | null> {
    return prisma.serviceCategory.findFirst({
      where: {
        id,
        activeStatus: true,
      },
    });
  },
};
