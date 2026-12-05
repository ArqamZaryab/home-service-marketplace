import type { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';

const reviewInclude = {
  customer: {
    select: {
      id: true,
      name: true,
    },
  },
} satisfies Prisma.ReviewInclude;

export type ReviewWithCustomer = Prisma.ReviewGetPayload<{
  include: typeof reviewInclude;
}>;

export interface CreateReviewRecordData {
  requestId: string;
  customerId: string;
  providerId: string;
  rating: number;
  comment: string;
}

export interface UpdateReviewRecordData {
  rating?: number;
  comment?: string;
}

export const reviewsRepository = {
  create(data: CreateReviewRecordData): Promise<ReviewWithCustomer> {
    return prisma.review.create({
      data,
      include: reviewInclude,
    });
  },

  findById(id: string): Promise<ReviewWithCustomer | null> {
    return prisma.review.findUnique({
      where: { id },
      include: reviewInclude,
    });
  },

  findByRequestId(requestId: string): Promise<ReviewWithCustomer | null> {
    return prisma.review.findUnique({
      where: { requestId },
      include: reviewInclude,
    });
  },

  findByProviderIdPaginated(
    providerId: string,
    skip: number,
    take: number
  ): Promise<[ReviewWithCustomer[], number]> {
    return prisma.$transaction([
      prisma.review.findMany({
        where: { providerId },
        include: reviewInclude,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip,
        take,
      }),
      prisma.review.count({ where: { providerId } }),
    ]);
  },

  updateById(id: string, data: UpdateReviewRecordData): Promise<ReviewWithCustomer> {
    return prisma.review.update({
      where: { id },
      data,
      include: reviewInclude,
    });
  },

  async deleteById(id: string): Promise<void> {
    await prisma.review.delete({
      where: { id },
    });
  },
};
