import type { Prisma } from '@prisma/client';
import { caseInsensitiveContains } from '../../utils/prismaFilters';
import type { ProviderSearchQuery } from './providers.schema';

/**
 * Builds the Prisma filter enforcing public provider eligibility (active + complete)
 * along with optional category, service area, and keyword filters.
 */
export function buildProviderSearchWhere(
  filters: Pick<ProviderSearchQuery, 'category' | 'area' | 'q'>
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
      serviceArea: caseInsensitiveContains(area),
    });
  }

  const keyword = filters.q?.trim();
  if (keyword) {
    const keywordFilter = caseInsensitiveContains(keyword);
    andConditions.push({
      OR: [
        { user: { name: keywordFilter } },
        { servicesOffered: keywordFilter },
        { bioDescription: keywordFilter },
        { serviceArea: keywordFilter },
        { category: { name: keywordFilter } },
      ],
    });
  }

  return { AND: andConditions };
}
