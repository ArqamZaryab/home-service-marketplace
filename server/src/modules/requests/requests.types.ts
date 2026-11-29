import type { RequestStatus, UserRole } from '@prisma/client';
import { ConflictError, ForbiddenError } from '../../utils/errors';

export type UpdatableRequestStatus = Exclude<RequestStatus, 'PENDING'>;

export const VALID_STATUS_TRANSITIONS: Record<RequestStatus, readonly RequestStatus[]> = {
  PENDING: ['ACCEPTED', 'DECLINED', 'CANCELLED'],
  ACCEPTED: ['COMPLETED', 'CANCELLED'],
  DECLINED: [],
  COMPLETED: [],
  CANCELLED: [],
};

export const ROLE_ALLOWED_TARGET_STATUSES: Record<
  'CUSTOMER' | 'PROVIDER',
  readonly UpdatableRequestStatus[]
> = {
  CUSTOMER: ['CANCELLED'],
  PROVIDER: ['ACCEPTED', 'DECLINED', 'COMPLETED'],
};

/**
 * Verifies that an actor (by role and ownership) can transition a request
 * from `currentStatus` to `targetStatus`. Throws ForbiddenError (403) or ConflictError (409).
 */
export function assertValidRequestTransition(params: {
  actorRole: UserRole;
  isOwner: boolean;
  currentStatus: RequestStatus;
  targetStatus: UpdatableRequestStatus;
}): void {
  const { actorRole, isOwner, currentStatus, targetStatus } = params;

  if (!isOwner || (actorRole !== 'CUSTOMER' && actorRole !== 'PROVIDER')) {
    throw new ForbiddenError('You do not have permission to update this service request.');
  }

  const allowedForRole = ROLE_ALLOWED_TARGET_STATUSES[actorRole];
  if (!allowedForRole.includes(targetStatus)) {
    if (actorRole === 'CUSTOMER') {
      throw new ForbiddenError(
        'Only the assigned service provider can accept, decline, or complete a request.'
      );
    }
    throw new ForbiddenError('Only the requesting customer can cancel a service request.');
  }

  const allowedNextStatuses = VALID_STATUS_TRANSITIONS[currentStatus];
  if (!allowedNextStatuses.includes(targetStatus)) {
    throw new ConflictError(
      `Cannot transition service request from ${currentStatus} to ${targetStatus}.`
    );
  }
}

export interface RequestCustomerSummary {
  id: string;
  name: string;
}

export interface RequestProviderSummary {
  id: string;
  name: string;
  serviceArea: string;
  contactPhone: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface RequestReviewSummary {
  id: string;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServiceRequestDto {
  id: string;
  customerId: string;
  providerId: string;
  serviceDescription: string;
  preferredTime: string;
  contactPhone: string;
  serviceAddress: string;
  status: RequestStatus;
  customer: RequestCustomerSummary;
  provider: RequestProviderSummary;
  review: RequestReviewSummary | null;
  createdAt: Date;
  updatedAt: Date;
}
