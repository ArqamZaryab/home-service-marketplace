import type { ServiceCategory } from '../types/category.types';
import { httpRequest, type ApiEnvelope } from './httpClient';

export function fetchCategories(): Promise<ApiEnvelope<{ categories: ServiceCategory[] }>> {
  return httpRequest<{ categories: ServiceCategory[] }>('/categories');
}
