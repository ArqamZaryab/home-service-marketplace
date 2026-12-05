import { ConflictError, NotFoundError } from '../../utils/errors';
import {
  buildPaginationMeta,
  getSkipTake,
  type PaginatedResult,
} from '../../utils/pagination';
import {
  adminRepository,
  type AdminCategoryRecord,
  type AdminProviderRecord,
} from './admin.repository';
import type {
  AdminCategoriesQuery,
  AdminProvidersQuery,
  CreateCategoryInput,
  UpdateCategoryInput,
} from './admin.schema';

export interface AdminCategoryDto {
  id: string;
  name: string;
  slug: string;
  description: string;
  activeStatus: boolean;
  providerCount: number;
  createdAt: Date;
}

export interface AdminProviderListingDto {
  id: string;
  userId: string;
  name: string;
  email: string;
  accountStatus: string;
  category: {
    id: string;
    name: string;
    slug: string;
    activeStatus: boolean;
  };
  serviceArea: string;
  contactPhone: string;
  availabilityStatus: string;
  activeStatus: boolean;
  requestCount: number;
  reviewCount: number;
  updatedAt: Date;
}

function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function mapCategory(record: AdminCategoryRecord): AdminCategoryDto {
  return {
    id: record.id,
    name: record.name,
    slug: record.slug,
    description: record.description,
    activeStatus: record.activeStatus,
    providerCount: record._count.providerProfiles,
    createdAt: record.createdAt,
  };
}

function mapProvider(record: AdminProviderRecord): AdminProviderListingDto {
  return {
    id: record.id,
    userId: record.userId,
    name: record.user.name,
    email: record.user.email,
    accountStatus: record.user.accountStatus,
    category: record.category,
    serviceArea: record.serviceArea,
    contactPhone: record.contactPhone,
    availabilityStatus: record.availabilityStatus,
    activeStatus: record.activeStatus,
    requestCount: record._count.serviceRequests,
    reviewCount: record._count.reviews,
    updatedAt: record.updatedAt,
  };
}

export const adminService = {
  async listCategories(
    query: AdminCategoriesQuery = { page: 1, limit: 20 }
  ): Promise<PaginatedResult<AdminCategoryDto>> {
    const { skip, take } = getSkipTake(query.page, query.limit);
    const [records, total] = await adminRepository.findCategoriesPaginated(skip, take);
    return {
      items: records.map(mapCategory),
      pagination: buildPaginationMeta(total, query.page, query.limit),
    };
  },

  async createCategory(input: CreateCategoryInput): Promise<AdminCategoryDto> {
    const normalizedSlug = input.slug ? input.slug : toSlug(input.name);
    const conflict = await adminRepository.findCategoryConflict(input.name, normalizedSlug);
    if (conflict) {
      throw new ConflictError('A service category with this name or slug already exists.');
    }

    const created = await adminRepository.createCategory({
      name: input.name,
      slug: normalizedSlug,
      description: input.description,
      activeStatus: input.activeStatus ?? true,
    });

    return mapCategory(created);
  },

  async updateCategory(id: string, input: UpdateCategoryInput): Promise<AdminCategoryDto> {
    const existing = await adminRepository.findCategoryById(id);
    if (!existing) {
      throw new NotFoundError('Service category not found.');
    }

    const nextSlug =
      input.slug !== undefined
        ? input.slug
        : input.name !== undefined && input.name !== existing.name
          ? toSlug(input.name)
          : undefined;

    const conflict = await adminRepository.findCategoryConflict(
      input.name,
      nextSlug,
      existing.id
    );
    if (conflict) {
      throw new ConflictError('A service category with this name or slug already exists.');
    }

    const updated = await adminRepository.updateCategory(id, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(nextSlug !== undefined ? { slug: nextSlug } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.activeStatus !== undefined ? { activeStatus: input.activeStatus } : {}),
    });

    return mapCategory(updated);
  },

  async listProviders(
    query: AdminProvidersQuery = { page: 1, limit: 20, status: 'ALL' }
  ): Promise<PaginatedResult<AdminProviderListingDto>> {
    const { skip, take } = getSkipTake(query.page, query.limit);
    const [records, total] = await adminRepository.findProvidersPaginated(
      { q: query.q, status: query.status },
      skip,
      take
    );
    return {
      items: records.map(mapProvider),
      pagination: buildPaginationMeta(total, query.page, query.limit),
    };
  },

  async updateProviderStatus(
    id: string,
    activeStatus: boolean
  ): Promise<AdminProviderListingDto> {
    const existing = await adminRepository.findProviderById(id);
    if (!existing) {
      throw new NotFoundError('Provider listing not found.');
    }

    const updated = await adminRepository.updateProviderStatus(id, activeStatus);
    return mapProvider(updated);
  },
};
