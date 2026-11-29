import { httpRequest, type ApiEnvelope } from './httpClient';

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  activeStatus: boolean;
  providerCount: number;
  createdAt: string;
}

export interface AdminProviderListing {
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
  updatedAt: string;
}

export interface CreateAdminCategoryPayload {
  name: string;
  slug?: string;
  description: string;
  activeStatus?: boolean;
}

export interface UpdateAdminCategoryPayload {
  name?: string;
  slug?: string;
  description?: string;
  activeStatus?: boolean;
}

export function fetchAdminCategories(
  token: string
): Promise<ApiEnvelope<{ categories: AdminCategory[] }>> {
  return httpRequest<{ categories: AdminCategory[] }>('/admin/categories', {
    method: 'GET',
    token,
  });
}

export function createAdminCategory(
  token: string,
  payload: CreateAdminCategoryPayload
): Promise<ApiEnvelope<{ category: AdminCategory }>> {
  return httpRequest<{ category: AdminCategory }>('/admin/categories', {
    method: 'POST',
    token,
    body: payload,
  });
}

export function updateAdminCategory(
  token: string,
  categoryId: string,
  payload: UpdateAdminCategoryPayload
): Promise<ApiEnvelope<{ category: AdminCategory }>> {
  return httpRequest<{ category: AdminCategory }>(
    `/admin/categories/${encodeURIComponent(categoryId)}`,
    {
      method: 'PATCH',
      token,
      body: payload,
    }
  );
}

export function fetchAdminProviders(
  token: string
): Promise<ApiEnvelope<{ providers: AdminProviderListing[] }>> {
  return httpRequest<{ providers: AdminProviderListing[] }>('/admin/providers', {
    method: 'GET',
    token,
  });
}

export function updateAdminProviderStatus(
  token: string,
  providerId: string,
  activeStatus: boolean
): Promise<ApiEnvelope<{ provider: AdminProviderListing }>> {
  return httpRequest<{ provider: AdminProviderListing }>(
    `/admin/providers/${encodeURIComponent(providerId)}/status`,
    {
      method: 'PATCH',
      token,
      body: { activeStatus },
    }
  );
}
