import type { UserRole } from '@prisma/client';
import { ConflictError, ForbiddenError, NotFoundError } from '../../utils/errors';
import {
  buildPaginationMeta,
  getSkipTake,
  type PaginatedResult,
} from '../../utils/pagination';
import { providersService } from '../providers/providers.service';
import {
  requestsRepository,
  type ServiceRequestWithRelations,
} from './requests.repository';
import type {
  CreateRequestInput,
  RequestsListQuery,
  UpdateRequestStatusInput,
} from './requests.schema';
import {
  assertValidRequestTransition,
  type ServiceRequestDto,
} from './requests.types';

function toServiceRequestDto(record: ServiceRequestWithRelations): ServiceRequestDto {
  return {
    id: record.id,
    customerId: record.customerId,
    providerId: record.providerId,
    serviceDescription: record.serviceDescription,
    preferredTime: record.preferredTime,
    contactPhone: record.contactPhone,
    serviceAddress: record.serviceAddress,
    status: record.status,
    customer: {
      id: record.customer.id,
      name: record.customer.name,
    },
    provider: {
      id: record.provider.id,
      name: record.provider.user.name,
      serviceArea: record.provider.serviceArea,
      contactPhone: record.provider.contactPhone,
      category: {
        id: record.provider.category.id,
        name: record.provider.category.name,
        slug: record.provider.category.slug,
      },
    },
    review: record.review
      ? {
          id: record.review.id,
          rating: record.review.rating,
          comment: record.review.comment,
          createdAt: record.review.createdAt,
          updatedAt: record.review.updatedAt,
        }
      : null,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

async function resolveActorOwnership(
  actorUserId: string,
  actorRole: UserRole,
  record: ServiceRequestWithRelations
): Promise<boolean> {
  if (actorRole === 'CUSTOMER') {
    return record.customerId === actorUserId;
  }

  if (actorRole === 'PROVIDER') {
    const profile = await providersService.getMyProfile(actorUserId);
    return Boolean(profile && record.providerId === profile.id);
  }

  return false;
}

export const requestsService = {
  async createRequest(
    customerUserId: string,
    input: CreateRequestInput
  ): Promise<ServiceRequestDto> {
    // Validates the target provider exists, is active, and has a complete listing.
    const provider = await providersService.getPublicProviderById(input.providerId);

    if (provider.userId === customerUserId) {
      throw new ForbiddenError('You cannot submit a service request to your own profile.');
    }

    const created = await requestsRepository.create({
      customerId: customerUserId,
      providerId: provider.id,
      serviceDescription: input.serviceDescription.trim(),
      preferredTime: input.preferredTime.trim(),
      contactPhone: input.contactPhone.trim(),
      serviceAddress: input.serviceAddress.trim(),
    });

    return toServiceRequestDto(created);
  },

  async listMyRequests(
    actorUserId: string,
    actorRole: UserRole,
    query: RequestsListQuery = { page: 1, limit: 10 }
  ): Promise<PaginatedResult<ServiceRequestDto>> {
    const { skip, take } = getSkipTake(query.page, query.limit);

    if (actorRole === 'CUSTOMER') {
      const [records, total] = await requestsRepository.findByCustomerIdPaginated(
        actorUserId,
        skip,
        take
      );
      return {
        items: records.map(toServiceRequestDto),
        pagination: buildPaginationMeta(total, query.page, query.limit),
      };
    }

    if (actorRole === 'PROVIDER') {
      const profile = await providersService.getMyProfile(actorUserId);
      if (!profile) {
        return {
          items: [],
          pagination: buildPaginationMeta(0, query.page, query.limit),
        };
      }
      const [records, total] = await requestsRepository.findByProviderIdPaginated(
        profile.id,
        skip,
        take
      );
      return {
        items: records.map(toServiceRequestDto),
        pagination: buildPaginationMeta(total, query.page, query.limit),
      };
    }

    throw new ForbiddenError('Only customers and service providers can view service requests.');
  },

  async getRequestById(
    requestId: string,
    actorUserId: string,
    actorRole: UserRole
  ): Promise<ServiceRequestDto> {
    const record = await requestsRepository.findById(requestId);
    if (!record) {
      throw new NotFoundError('Service request was not found.');
    }

    const isOwner = await resolveActorOwnership(actorUserId, actorRole, record);
    if (!isOwner) {
      throw new ForbiddenError('You do not have permission to view this service request.');
    }

    return toServiceRequestDto(record);
  },

  async updateRequestStatus(
    requestId: string,
    actorUserId: string,
    actorRole: UserRole,
    input: UpdateRequestStatusInput
  ): Promise<ServiceRequestDto> {
    const record = await requestsRepository.findById(requestId);
    if (!record) {
      throw new NotFoundError('Service request was not found.');
    }

    const isOwner = await resolveActorOwnership(actorUserId, actorRole, record);

    assertValidRequestTransition({
      actorRole,
      isOwner,
      currentStatus: record.status,
      targetStatus: input.status,
    });

    const updated = await requestsRepository.updateStatusIfCurrent(
      record.id,
      record.status,
      input.status
    );
    if (!updated) {
      throw new ConflictError('Service request status has already changed.');
    }

    const latest = await requestsRepository.findById(record.id);
    if (!latest) {
      throw new NotFoundError('Service request was not found.');
    }

    return toServiceRequestDto(latest);
  },
};
