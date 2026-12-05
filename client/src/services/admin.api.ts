import type { PaginatedResponse, PaginationQuery } from '../types/pagination.types';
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

export type AdminProviderStatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

export interface AdminProvidersQuery extends PaginationQuery {
  q?: string;
  status?: AdminProviderStatusFilter;
}

export function fetchAdminCategories(
  query: PaginationQuery = {}
): Promise<ApiEnvelope<PaginatedResponse<AdminCategory>>> {
  const params = new URLSearchParams();
  if (query.page !== undefined) {
    params.set('page', String(query.page));
  }
  if (query.limit !== undefined) {
    params.set('limit', String(query.limit));
  }

  const qs = params.toString();
  return httpRequest<PaginatedResponse<AdminCategory>>(
    qs ? `/admin/categories?${qs}` : '/admin/categories',
    {
      method: 'GET',
    }
  );
}

export function createAdminCategory(
  payload: CreateAdminCategoryPayload
): Promise<ApiEnvelope<{ category: AdminCategory }>> {
  return httpRequest<{ category: AdminCategory }>('/admin/categories', {
    method: 'POST',
    body: payload,
  });
}

export function updateAdminCategory(
  categoryId: string,
  payload: UpdateAdminCategoryPayload
): Promise<ApiEnvelope<{ category: AdminCategory }>> {
  return httpRequest<{ category: AdminCategory }>(
    `/admin/categories/${encodeURIComponent(categoryId)}`,
    {
      method: 'PATCH',
      body: payload,
    }
  );
}

export function fetchAdminProviders(
  query: AdminProvidersQuery = {}
): Promise<ApiEnvelope<PaginatedResponse<AdminProviderListing>>> {
  const params = new URLSearchParams();
  if (query.page !== undefined) {
    params.set('page', String(query.page));
  }
  if (query.limit !== undefined) {
    params.set('limit', String(query.limit));
  }
  if (query.q?.trim()) {
    params.set('q', query.q.trim());
  }
  if (query.status && query.status !== 'ALL') {
    params.set('status', query.status);
  }

  const qs = params.toString();
  return httpRequest<PaginatedResponse<AdminProviderListing>>(
    qs ? `/admin/providers?${qs}` : '/admin/providers',
    {
      method: 'GET',
    }
  );
}

export function updateAdminProviderStatus(
  providerId: string,
  activeStatus: boolean
): Promise<ApiEnvelope<{ provider: AdminProviderListing }>> {
  return httpRequest<{ provider: AdminProviderListing }>(
    `/admin/providers/${encodeURIComponent(providerId)}/status`,
    {
      method: 'PATCH',
      body: { activeStatus },
    }
  );
}
