import type { PaginatedResponse, PaginationQuery } from '../types/pagination.types';
import type {
  CreateServiceRequestPayload,
  ServiceRequest,
  UpdateRequestStatusPayload,
} from '../types/request.types';
import { httpRequest, type ApiEnvelope } from './httpClient';

export function createServiceRequest(
  payload: CreateServiceRequestPayload
): Promise<ApiEnvelope<{ request: ServiceRequest }>> {
  return httpRequest<{ request: ServiceRequest }>('/requests', {
    method: 'POST',
    body: payload,
  });
}

export function fetchMyRequests(
  query: PaginationQuery = {}
): Promise<ApiEnvelope<PaginatedResponse<ServiceRequest>>> {
  const params = new URLSearchParams();
  if (query.page !== undefined) {
    params.set('page', String(query.page));
  }
  if (query.limit !== undefined) {
    params.set('limit', String(query.limit));
  }

  const qs = params.toString();
  return httpRequest<PaginatedResponse<ServiceRequest>>(
    qs ? `/requests/mine?${qs}` : '/requests/mine',
    {
      method: 'GET',
    }
  );
}

export function fetchRequestById(
  requestId: string
): Promise<ApiEnvelope<{ request: ServiceRequest }>> {
  return httpRequest<{ request: ServiceRequest }>(
    `/requests/${encodeURIComponent(requestId)}`,
    {
      method: 'GET',
    }
  );
}

export function updateRequestStatus(
  requestId: string,
  payload: UpdateRequestStatusPayload
): Promise<ApiEnvelope<{ request: ServiceRequest }>> {
  return httpRequest<{ request: ServiceRequest }>(
    `/requests/${encodeURIComponent(requestId)}/status`,
    {
      method: 'PATCH',
      body: payload,
    }
  );
}
