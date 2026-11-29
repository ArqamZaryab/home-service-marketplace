export interface ReviewCustomerSummary {
  id: string;
  name: string;
}

export interface ReviewSummary {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicReview {
  id: string;
  requestId: string;
  providerId: string;
  rating: number;
  comment: string;
  customer: ReviewCustomerSummary;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReviewPayload {
  requestId: string;
  rating: number;
  comment: string;
}

export interface UpdateReviewPayload {
  rating?: number;
  comment?: string;
}
