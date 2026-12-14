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

const AUTH_EXCLUDED_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
];

let unauthorizedHandler: (() => void) | null = null;
let unauthorizedNotifying = false;

/**
 * Registers a global handler invoked once per tick when an authenticated request
 * receives HTTP 401 Unauthorized on a non-auth endpoint.
 */
export function setUnauthorizedHandler(handler: (() => void) | null): () => void {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
}

function isAuthEndpoint(normalizedPath: string): boolean {
  const pathWithoutQuery = normalizedPath.split('?')[0];
  return AUTH_EXCLUDED_PATHS.includes(pathWithoutQuery);
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  signal?: AbortSignal;
  suppressUnauthorizedHandler?: boolean;
}

/**
 * Centralized HTTP client wrapping the standardized backend JSON envelope.
 */
export async function httpRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<ApiEnvelope<T>> {
  const {
    body,
    headers,
    signal,
    suppressUnauthorizedHandler = false,
    ...rest
  } = options;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  const requestHeaders = new Headers(headers);
  if (body !== undefined && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  if (!requestHeaders.has('X-Requested-With')) {
    requestHeaders.set('X-Requested-With', 'XMLHttpRequest');
  }

  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...rest,
    credentials: 'include',
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (
    response.status === 401 &&
    !suppressUnauthorizedHandler &&
    !isAuthEndpoint(normalizedPath) &&
    unauthorizedHandler &&
    !unauthorizedNotifying
  ) {
    unauthorizedNotifying = true;
    try {
      unauthorizedHandler();
    } finally {
      queueMicrotask(() => {
        unauthorizedNotifying = false;
      });
    }
  }

  let payload: Partial<ApiEnvelope<T>> | null = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = (await response.json()) as Partial<ApiEnvelope<T>>;
  }

  if (!response.ok || payload?.success === false) {
    const fallbackMessage = contentType.includes('text/html')
      ? `API route returned HTML instead of JSON (HTTP ${response.status}). Check Vercel Root Directory and /api routing.`
      : `Unable to complete the request (HTTP ${response.status}).`;

    throw new ApiClientError(
      payload?.message || fallbackMessage,
      response.status,
      payload?.errors
    );
  }

  if (!payload) {
    throw new ApiClientError(
      contentType.includes('text/html')
        ? `API route returned HTML instead of JSON (HTTP ${response.status}). Check Vercel Root Directory and /api routing.`
        : `API returned a non-JSON response (${contentType || 'unknown'}).`,
      response.status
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
