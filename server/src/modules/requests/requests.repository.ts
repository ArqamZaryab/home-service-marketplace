import type { Prisma, RequestStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';

const requestInclude = {
  customer: {
    select: {
      id: true,
      name: true,
    },
  },
  provider: {
    select: {
      id: true,
      serviceArea: true,
      contactPhone: true,
      user: {
        select: {
          name: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
  },
  review: {
    select: {
      id: true,
      rating: true,
      comment: true,
      createdAt: true,
      updatedAt: true,
    },
  },
} satisfies Prisma.ServiceRequestInclude;

export type ServiceRequestWithRelations = Prisma.ServiceRequestGetPayload<{
  include: typeof requestInclude;
}>;

export interface CreateServiceRequestRecordData {
  customerId: string;
  providerId: string;
  serviceDescription: string;
  preferredTime: string;
  contactPhone: string;
  serviceAddress: string;
}

export const requestsRepository = {
  create(data: CreateServiceRequestRecordData): Promise<ServiceRequestWithRelations> {
    return prisma.serviceRequest.create({
      data: {
        ...data,
        status: 'PENDING',
      },
      include: requestInclude,
    });
  },

  findById(id: string): Promise<ServiceRequestWithRelations | null> {
    return prisma.serviceRequest.findUnique({
      where: { id },
      include: requestInclude,
    });
  },

  findByCustomerId(customerId: string): Promise<ServiceRequestWithRelations[]> {
    return prisma.serviceRequest.findMany({
      where: { customerId },
      include: requestInclude,
      orderBy: [{ createdAt: 'desc' }],
    });
  },

  findByProviderId(providerId: string): Promise<ServiceRequestWithRelations[]> {
    return prisma.serviceRequest.findMany({
      where: { providerId },
      include: requestInclude,
      orderBy: [{ createdAt: 'desc' }],
    });
  },

  updateStatus(id: string, status: RequestStatus): Promise<ServiceRequestWithRelations> {
    return prisma.serviceRequest.update({
      where: { id },
      data: { status },
      include: requestInclude,
    });
  },
};
