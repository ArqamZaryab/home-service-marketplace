export interface FieldError {
  field: string;
  message: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: FieldError[];
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly errors?: FieldError[];

  constructor(message: string, status: number, errors?: FieldError[]) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = errors;
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  token?: string | null;
}

/**
 * Centralized HTTP client wrapping the standardized backend JSON envelope.
 */
export async function httpRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<ApiEnvelope<T>> {
  const { body, headers, token, ...rest } = options;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  const requestHeaders = new Headers(headers);
  if (body !== undefined && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...rest,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let payload: Partial<ApiEnvelope<T>> | null = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = (await response.json()) as Partial<ApiEnvelope<T>>;
  }

  if (!response.ok || payload?.success === false) {
    throw new ApiClientError(
      payload?.message || 'Unable to complete the request. Please try again.',
      response.status,
      payload?.errors
    );
  }

  return payload as ApiEnvelope<T>;
}

export interface HealthStatus {
  status: string;
  database: string;
  timestamp: string;
}

export function fetchHealthStatus(): Promise<ApiEnvelope<HealthStatus>> {
  return httpRequest<HealthStatus>('/health');
}
