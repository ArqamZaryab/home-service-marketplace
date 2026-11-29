import type { RequestStatus } from '../components/ui';

export type UpdatableRequestStatus = 'ACCEPTED' | 'DECLINED' | 'COMPLETED' | 'CANCELLED';

export interface RequestCustomerSummary {
  id: string;
  name: string;
}

export interface RequestProviderSummary {
  id: string;
  name: string;
  serviceArea: string;
  contactPhone: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface RequestReviewSummary {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceRequest {
  id: string;
  customerId: string;
  providerId: string;
  serviceDescription: string;
  preferredTime: string;
  contactPhone: string;
  serviceAddress: string;
  status: RequestStatus;
  customer: RequestCustomerSummary;
  provider: RequestProviderSummary;
  review?: RequestReviewSummary | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateServiceRequestPayload {
  providerId: string;
  serviceDescription: string;
  preferredTime: string;
  contactPhone: string;
  serviceAddress: string;
}

export interface UpdateRequestStatusPayload {
  status: UpdatableRequestStatus;
}
