import type { ServiceCategory } from '@prisma/client';
import { NotFoundError } from '../../utils/errors';
import { categoriesRepository } from './categories.repository';
import type { ServiceCategoryDto } from './categories.types';

function toCategoryDto(category: ServiceCategory): ServiceCategoryDto {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    activeStatus: category.activeStatus,
  };
}

export const categoriesService = {
  async listActiveCategories(): Promise<ServiceCategoryDto[]> {
    const categories = await categoriesRepository.findAllActive();
    return categories.map(toCategoryDto);
  },

  async getActiveCategoryById(id: string): Promise<ServiceCategoryDto> {
    const category = await categoriesRepository.findActiveById(id);
    if (!category) {
      throw new NotFoundError('Selected service category was not found or is inactive.');
    }
    return toCategoryDto(category);
  },
};
