import type { PaginatedResponse, PaginationQuery } from '../types/pagination.types';
import type {
  ProviderOwnProfile,
  ProviderSearchFilters,
  PublicProvider,
  UpsertProviderProfileRequest,
} from '../types/provider.types';
import { httpRequest, type ApiEnvelope } from './httpClient';

export interface SearchProvidersOptions {
  signal?: AbortSignal;
}

export function searchProviders(
  filters: ProviderSearchFilters & PaginationQuery = {},
  options: SearchProvidersOptions = {}
): Promise<ApiEnvelope<PaginatedResponse<PublicProvider>>> {
  const params = new URLSearchParams();
  if (filters.category?.trim()) {
    params.set('category', filters.category.trim());
  }
  if (filters.area?.trim()) {
    params.set('area', filters.area.trim());
  }
  if (filters.q?.trim()) {
    params.set('q', filters.q.trim());
  }
  if (filters.page !== undefined) {
    params.set('page', String(filters.page));
  }
  if (filters.limit !== undefined) {
    params.set('limit', String(filters.limit));
  }

  const query = params.toString();
  return httpRequest<PaginatedResponse<PublicProvider>>(
    query ? `/providers?${query}` : '/providers',
    options.signal ? { signal: options.signal } : {}
  );
}

export function fetchProviderById(
  providerId: string
): Promise<ApiEnvelope<{ provider: PublicProvider }>> {
  return httpRequest<{ provider: PublicProvider }>(
    `/providers/${encodeURIComponent(providerId)}`
  );
}

export function fetchMyProviderProfile(): Promise<
  ApiEnvelope<{ provider: ProviderOwnProfile | null }>
> {
  return httpRequest<{ provider: ProviderOwnProfile | null }>('/providers/me', {
    method: 'GET',
  });
}

export function saveMyProviderProfile(
  payload: UpsertProviderProfileRequest
): Promise<ApiEnvelope<{ provider: ProviderOwnProfile }>> {
  return httpRequest<{ provider: ProviderOwnProfile }>('/providers/me', {
    method: 'PUT',
    body: payload,
  });
}
