import type { RequestStatus } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import {
  createRequestSchema,
  updateRequestStatusSchema,
} from '../../src/modules/requests/requests.schema';
import {
  assertValidRequestTransition,
  type UpdatableRequestStatus,
} from '../../src/modules/requests/requests.types';
import { ConflictError, ForbiddenError } from '../../src/utils/errors';

describe('Service Request State Machine & Validation (M3)', () => {
  const allTargetStatuses: UpdatableRequestStatus[] = [
    'ACCEPTED',
    'DECLINED',
    'COMPLETED',
    'CANCELLED',
  ];
  const allCurrentStatuses: RequestStatus[] = [
    'PENDING',
    'ACCEPTED',
    'DECLINED',
    'COMPLETED',
    'CANCELLED',
  ];

  it('allows valid transitions for owning Provider and Customer', () => {
    expect(() =>
      assertValidRequestTransition({
        actorRole: 'PROVIDER',
        isOwner: true,
        currentStatus: 'PENDING',
        targetStatus: 'ACCEPTED',
      })
    ).not.toThrow();

    expect(() =>
      assertValidRequestTransition({
        actorRole: 'PROVIDER',
        isOwner: true,
        currentStatus: 'PENDING',
        targetStatus: 'DECLINED',
      })
    ).not.toThrow();

    expect(() =>
      assertValidRequestTransition({
        actorRole: 'PROVIDER',
        isOwner: true,
        currentStatus: 'ACCEPTED',
        targetStatus: 'COMPLETED',
      })
    ).not.toThrow();

    expect(() =>
      assertValidRequestTransition({
        actorRole: 'CUSTOMER',
        isOwner: true,
        currentStatus: 'PENDING',
        targetStatus: 'CANCELLED',
      })
    ).not.toThrow();

    expect(() =>
      assertValidRequestTransition({
        actorRole: 'CUSTOMER',
        isOwner: true,
        currentStatus: 'ACCEPTED',
        targetStatus: 'CANCELLED',
      })
    ).not.toThrow();
  });

  it('rejects non-owners and cross-role transitions with ForbiddenError (403)', () => {
    for (const currentStatus of allCurrentStatuses) {
      for (const targetStatus of allTargetStatuses) {
        expect(() =>
          assertValidRequestTransition({
            actorRole: 'CUSTOMER',
            isOwner: false,
            currentStatus,
            targetStatus,
          })
        ).toThrow(ForbiddenError);

        expect(() =>
          assertValidRequestTransition({
            actorRole: 'PROVIDER',
            isOwner: false,
            currentStatus,
            targetStatus,
          })
        ).toThrow(ForbiddenError);
      }
    }

    // Customer cannot accept, decline, or complete
    for (const providerOnlyTarget of ['ACCEPTED', 'DECLINED', 'COMPLETED'] as const) {
      expect(() =>
        assertValidRequestTransition({
          actorRole: 'CUSTOMER',
          isOwner: true,
          currentStatus: 'PENDING',
          targetStatus: providerOnlyTarget,
        })
      ).toThrow(ForbiddenError);
    }

    // Provider cannot cancel on behalf of customer
    expect(() =>
      assertValidRequestTransition({
        actorRole: 'PROVIDER',
        isOwner: true,
        currentStatus: 'PENDING',
        targetStatus: 'CANCELLED',
      })
    ).toThrow(ForbiddenError);
  });

  it('rejects invalid state transitions (including terminal states) with ConflictError (409)', () => {
    // Provider cannot mark PENDING directly as COMPLETED
    expect(() =>
      assertValidRequestTransition({
        actorRole: 'PROVIDER',
        isOwner: true,
        currentStatus: 'PENDING',
        targetStatus: 'COMPLETED',
      })
    ).toThrow(ConflictError);

    // Provider cannot ACCEPT or DECLINE an already ACCEPTED request
    expect(() =>
      assertValidRequestTransition({
        actorRole: 'PROVIDER',
        isOwner: true,
        currentStatus: 'ACCEPTED',
        targetStatus: 'ACCEPTED',
      })
    ).toThrow(ConflictError);
    expect(() =>
      assertValidRequestTransition({
        actorRole: 'PROVIDER',
        isOwner: true,
        currentStatus: 'ACCEPTED',
        targetStatus: 'DECLINED',
      })
    ).toThrow(ConflictError);

    // Terminal states cannot transition anywhere
    for (const terminalStatus of ['DECLINED', 'COMPLETED', 'CANCELLED'] as const) {
      expect(() =>
        assertValidRequestTransition({
          actorRole: 'CUSTOMER',
          isOwner: true,
          currentStatus: terminalStatus,
          targetStatus: 'CANCELLED',
        })
      ).toThrow(ConflictError);

      for (const targetStatus of ['ACCEPTED', 'DECLINED', 'COMPLETED'] as const) {
        expect(() =>
          assertValidRequestTransition({
            actorRole: 'PROVIDER',
            isOwner: true,
            currentStatus: terminalStatus,
            targetStatus,
          })
        ).toThrow(ConflictError);
      }
    }
  });

  it('validates createRequestSchema and updateRequestStatusSchema', () => {
    expect(
      createRequestSchema.safeParse({
        providerId: '',
        serviceDescription: 'short',
        preferredTime: 'x',
        contactPhone: '123',
        serviceAddress: 'no',
      }).success
    ).toBe(false);

    expect(
      createRequestSchema.safeParse({
        providerId: 'prov_1',
        serviceDescription: 'Kitchen sink pipe has a steady leak under the trap.',
        preferredTime: 'Tomorrow 10:00 AM - 12:00 PM',
        contactPhone: '0300-1234567',
        serviceAddress: 'House 14, Street 6, DHA Phase 5',
      }).success
    ).toBe(true);

    expect(updateRequestStatusSchema.safeParse({ status: 'PENDING' }).success).toBe(false);
    expect(updateRequestStatusSchema.safeParse({ status: 'ACCEPTED' }).success).toBe(true);
  });
});
