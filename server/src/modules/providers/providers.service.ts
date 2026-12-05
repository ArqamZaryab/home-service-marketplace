import { NotFoundError } from '../../utils/errors';
import {
  buildPaginationMeta,
  getSkipTake,
  type PaginatedResult,
} from '../../utils/pagination';
import { categoriesService } from '../categories/categories.service';
import { buildProviderSearchWhere } from './providers.filters';
import {
  providersRepository,
  type ProviderProfileWithRelations,
  type ProviderRatingStats,
} from './providers.repository';
import type {
  ProviderSearchQuery,
  UpsertProviderProfileInput,
} from './providers.schema';
import type { ProviderOwnProfileDto, PublicProviderDto } from './providers.types';

function isProfileComplete(record: ProviderProfileWithRelations): boolean {
  return Boolean(
    record.categoryId &&
      record.serviceArea.trim() &&
      record.contactPhone.trim() &&
      record.bioDescription.trim() &&
      record.servicesOffered.trim()
  );
}

function toPublicProviderDto(
  record: ProviderProfileWithRelations,
  ratingStats?: ProviderRatingStats
): PublicProviderDto {
  const reviewCount = ratingStats?.reviewCount ?? 0;
  const averageRating =
    reviewCount > 0 && ratingStats ? ratingStats.averageRating : null;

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

function toOwnProfileDto(
  record: ProviderProfileWithRelations,
  ratingStats?: ProviderRatingStats
): ProviderOwnProfileDto {
  return {
    ...toPublicProviderDto(record, ratingStats),
    activeStatus: record.activeStatus,
    isComplete: isProfileComplete(record),
  };
}

export const providersService = {
  async searchProviders(
    query: ProviderSearchQuery
  ): Promise<PaginatedResult<PublicProviderDto>> {
    const where = buildProviderSearchWhere(query);
    const { skip, take } = getSkipTake(query.page, query.limit);
    const [providers, total] = await providersRepository.findPublicPaginated(
      where,
      skip,
      take
    );
    const ratingMap = await providersRepository.getRatingStatsByProviderIds(
      providers.map((item) => item.id)
    );

    return {
      items: providers.map((item) => toPublicProviderDto(item, ratingMap.get(item.id))),
      pagination: buildPaginationMeta(total, query.page, query.limit),
    };
  },

  async getPublicProviderById(id: string): Promise<PublicProviderDto> {
    const provider = await providersRepository.findPublicById(id);
    if (!provider) {
      throw new NotFoundError('Service provider was not found.');
    }

    const ratingMap = await providersRepository.getRatingStatsByProviderIds([provider.id]);
    return toPublicProviderDto(provider, ratingMap.get(provider.id));
  },

  async getMyProfile(userId: string): Promise<ProviderOwnProfileDto | null> {
    const profile = await providersRepository.findByUserId(userId);
    if (!profile) {
      return null;
    }

    const ratingMap = await providersRepository.getRatingStatsByProviderIds([profile.id]);
    return toOwnProfileDto(profile, ratingMap.get(profile.id));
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
    });

    const ratingMap = await providersRepository.getRatingStatsByProviderIds([updated.id]);
    return toOwnProfileDto(updated, ratingMap.get(updated.id));
  },
};
