import type {
  ProviderOwnProfile,
  ProviderSearchFilters,
  PublicProvider,
  UpsertProviderProfileRequest,
} from '../types/provider.types';
import { httpRequest, type ApiEnvelope } from './httpClient';

export function searchProviders(
  filters: ProviderSearchFilters = {}
): Promise<ApiEnvelope<{ providers: PublicProvider[] }>> {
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

  const query = params.toString();
  return httpRequest<{ providers: PublicProvider[] }>(
    query ? `/providers?${query}` : '/providers'
  );
}

export function fetchProviderById(
  providerId: string
): Promise<ApiEnvelope<{ provider: PublicProvider }>> {
  return httpRequest<{ provider: PublicProvider }>(`/providers/${encodeURIComponent(providerId)}`);
}

export function fetchMyProviderProfile(
  token: string
): Promise<ApiEnvelope<{ provider: ProviderOwnProfile | null }>> {
  return httpRequest<{ provider: ProviderOwnProfile | null }>('/providers/me', {
    method: 'GET',
    token,
  });
}

export function saveMyProviderProfile(
  token: string,
  payload: UpsertProviderProfileRequest
): Promise<ApiEnvelope<{ provider: ProviderOwnProfile }>> {
  return httpRequest<{ provider: ProviderOwnProfile }>('/providers/me', {
    method: 'PUT',
    token,
    body: payload,
  });
}
