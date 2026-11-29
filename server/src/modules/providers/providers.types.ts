import type { AvailabilityStatus } from '@prisma/client';

export interface ProviderCategorySummary {
  id: string;
  name: string;
  slug: string;
}

export interface PublicProviderDto {
  id: string;
  userId: string;
  name: string;
  category: ProviderCategorySummary;
  bioDescription: string;
  servicesOffered: string;
  serviceArea: string;
  contactPhone: string;
  availabilityStatus: AvailabilityStatus;
  availabilityNote: string | null;
  averageRating: number | null;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProviderOwnProfileDto extends PublicProviderDto {
  activeStatus: boolean;
  isComplete: boolean;
}
