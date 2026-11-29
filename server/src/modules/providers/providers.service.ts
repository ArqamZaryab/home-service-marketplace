import { NotFoundError } from '../../utils/errors';
import { categoriesService } from '../categories/categories.service';
import { buildProviderSearchWhere } from './providers.filters';
import {
  providersRepository,
  type ProviderProfileWithRelations,
} from './providers.repository';
import type {
  ProviderSearchQuery,
  UpsertProviderProfileInput,
} from './providers.schema';
import type { ProviderOwnProfileDto, PublicProviderDto } from './providers.types';

function computeRatingSummary(reviews: Array<{ rating: number }>): {
  averageRating: number | null;
  reviewCount: number;
} {
  const reviewCount = reviews.length;
  if (reviewCount === 0) {
    return { averageRating: null, reviewCount: 0 };
  }

  const total = reviews.reduce((sum, item) => sum + item.rating, 0);
  const averageRating = Math.round((total / reviewCount) * 10) / 10;
  return { averageRating, reviewCount };
}

function isProfileComplete(record: ProviderProfileWithRelations): boolean {
  return Boolean(
    record.categoryId &&
      record.serviceArea.trim() &&
      record.contactPhone.trim() &&
      record.bioDescription.trim() &&
      record.servicesOffered.trim()
  );
}

function toPublicProviderDto(record: ProviderProfileWithRelations): PublicProviderDto {
  const { averageRating, reviewCount } = computeRatingSummary(record.reviews);

  return {
    id: record.id,
    userId: record.userId,
    name: record.user.name,
    category: {
      id: record.category.id,
      name: record.category.name,
      slug: record.category.slug,
    },
    bioDescription: record.bioDescription,
    servicesOffered: record.servicesOffered,
    serviceArea: record.serviceArea,
    contactPhone: record.contactPhone,
    availabilityStatus: record.availabilityStatus,
    availabilityNote: record.availabilityNote,
    averageRating,
    reviewCount,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function toOwnProfileDto(record: ProviderProfileWithRelations): ProviderOwnProfileDto {
  return {
    ...toPublicProviderDto(record),
    activeStatus: record.activeStatus,
    isComplete: isProfileComplete(record),
  };
}

export const providersService = {
  async searchProviders(query: ProviderSearchQuery): Promise<PublicProviderDto[]> {
    const where = buildProviderSearchWhere(query);
    const providers = await providersRepository.findPublicMany(where);
    return providers.map(toPublicProviderDto);
  },

  async getPublicProviderById(id: string): Promise<PublicProviderDto> {
    const provider = await providersRepository.findPublicById(id);
    if (!provider) {
      throw new NotFoundError('Service provider was not found.');
    }
    return toPublicProviderDto(provider);
  },

  async getMyProfile(userId: string): Promise<ProviderOwnProfileDto | null> {
    const profile = await providersRepository.findByUserId(userId);
    return profile ? toOwnProfileDto(profile) : null;
  },

  async upsertMyProfile(
    userId: string,
    input: UpsertProviderProfileInput
  ): Promise<ProviderOwnProfileDto> {
    await categoriesService.getActiveCategoryById(input.categoryId);

    const updated = await providersRepository.upsertByUserId(userId, {
      categoryId: input.categoryId,
      bioDescription: input.bioDescription.trim(),
      servicesOffered: input.servicesOffered.trim(),
      serviceArea: input.serviceArea.trim(),
      contactPhone: input.contactPhone.trim(),
      availabilityStatus: input.availabilityStatus,
      availabilityNote: input.availabilityNote ?? null,
      activeStatus: input.activeStatus ?? true,
    });

    return toOwnProfileDto(updated);
  },
};
