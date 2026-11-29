import type {
  CreateServiceRequestPayload,
  ServiceRequest,
  UpdateRequestStatusPayload,
} from '../types/request.types';
import { httpRequest, type ApiEnvelope } from './httpClient';

export function createServiceRequest(
  token: string,
  payload: CreateServiceRequestPayload
): Promise<ApiEnvelope<{ request: ServiceRequest }>> {
  return httpRequest<{ request: ServiceRequest }>('/requests', {
    method: 'POST',
    token,
    body: payload,
  });
}

export function fetchMyRequests(
  token: string
): Promise<ApiEnvelope<{ requests: ServiceRequest[] }>> {
  return httpRequest<{ requests: ServiceRequest[] }>('/requests/mine', {
    method: 'GET',
    token,
  });
}

export function fetchRequestById(
  token: string,
  requestId: string
): Promise<ApiEnvelope<{ request: ServiceRequest }>> {
  return httpRequest<{ request: ServiceRequest }>(
    `/requests/${encodeURIComponent(requestId)}`,
    {
      method: 'GET',
      token,
    }
  );
}

export function updateRequestStatus(
  token: string,
  requestId: string,
  payload: UpdateRequestStatusPayload
): Promise<ApiEnvelope<{ request: ServiceRequest }>> {
  return httpRequest<{ request: ServiceRequest }>(
    `/requests/${encodeURIComponent(requestId)}/status`,
    {
      method: 'PATCH',
      token,
      body: payload,
    }
  );
}
