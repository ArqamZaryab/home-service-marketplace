import type {
  AuthPayload,
  AuthUser,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from '../types/auth.types';
import { httpRequest, type ApiEnvelope } from './httpClient';

export function registerUser(
  payload: RegisterRequest
): Promise<ApiEnvelope<AuthPayload>> {
  return httpRequest<AuthPayload>('/auth/register', {
    method: 'POST',
    body: payload,
  });
}

export function loginUser(
  payload: LoginRequest
): Promise<ApiEnvelope<AuthPayload>> {
  return httpRequest<AuthPayload>('/auth/login', {
    method: 'POST',
    body: payload,
  });
}

export function logoutUser(): Promise<ApiEnvelope<null>> {
  return httpRequest<null>('/auth/logout', {
    method: 'POST',
  });
}

export function fetchCurrentUser(
  options: { suppressUnauthorizedHandler?: boolean } = {}
): Promise<ApiEnvelope<{ user: AuthUser }>> {
  return httpRequest<{ user: AuthUser }>('/auth/me', {
    method: 'GET',
    suppressUnauthorizedHandler: options.suppressUnauthorizedHandler,
  });
}

export function requestPasswordReset(
  payload: ForgotPasswordRequest
): Promise<ApiEnvelope<null>> {
  return httpRequest<null>('/auth/forgot-password', {
    method: 'POST',
    body: payload,
  });
}

export function resetPassword(
  payload: ResetPasswordRequest
): Promise<ApiEnvelope<null>> {
  return httpRequest<null>('/auth/reset-password', {
    method: 'POST',
    body: payload,
  });
}
