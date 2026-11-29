export type AvailabilityStatus = 'AVAILABLE' | 'BUSY' | 'UNAVAILABLE';

export interface ProviderCategorySummary {
  id: string;
  name: string;
  slug: string;
}

export interface PublicProvider {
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
  createdAt: string;
  updatedAt: string;
}

export interface ProviderOwnProfile extends PublicProvider {
  activeStatus: boolean;
  isComplete: boolean;
}

export interface ProviderSearchFilters {
  category?: string;
  area?: string;
  q?: string;
}

export interface UpsertProviderProfileRequest {
  categoryId: string;
  bioDescription: string;
  servicesOffered: string;
  serviceArea: string;
  contactPhone: string;
  availabilityStatus: AvailabilityStatus;
  availabilityNote?: string | null;
  activeStatus?: boolean;
}
