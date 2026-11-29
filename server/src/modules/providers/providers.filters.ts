import type { Prisma } from '@prisma/client';
import type { ProviderSearchQuery } from './providers.schema';

/**
 * Builds the Prisma filter enforcing public provider eligibility (active + complete)
 * along with optional category, service area, and keyword filters.
 */
export function buildProviderSearchWhere(
  filters: ProviderSearchQuery
): Prisma.ProviderProfileWhereInput {
  const andConditions: Prisma.ProviderProfileWhereInput[] = [
    { activeStatus: true },
    { serviceArea: { not: '' } },
    { contactPhone: { not: '' } },
    { bioDescription: { not: '' } },
    { servicesOffered: { not: '' } },
    { user: { accountStatus: 'ACTIVE' } },
    { category: { activeStatus: true } },
  ];

  const category = filters.category?.trim();
  if (category) {
    andConditions.push({
      category: {
        activeStatus: true,
        OR: [{ slug: category }, { id: category }],
      },
    });
  }

  const area = filters.area?.trim();
  if (area) {
    andConditions.push({
      serviceArea: { contains: area },
    });
  }

  const keyword = filters.q?.trim();
  if (keyword) {
    andConditions.push({
      OR: [
        { user: { name: { contains: keyword } } },
        { servicesOffered: { contains: keyword } },
        { bioDescription: { contains: keyword } },
        { serviceArea: { contains: keyword } },
        { category: { name: { contains: keyword } } },
      ],
    });
  }

  return { AND: andConditions };
}
