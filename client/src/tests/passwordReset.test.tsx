import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('Forgot Password & Reset Password UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('navigates from LoginPage Forgot Password link, validates email, and handles success and 503 failure', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/login');

    const fetchMock = vi.spyOn(globalThis, 'fetch');

    render(<App />);

    const forgotLink = screen.getByRole('link', { name: 'Forgot Password?' });
    expect(forgotLink).toHaveAttribute('href', '/forgot-password');

    await user.click(forgotLink);
    expect(screen.getByRole('heading', { name: 'Forgot Password' })).toBeInTheDocument();

    // Empty submit -> inline validation error
    await user.click(screen.getByRole('button', { name: 'Send Reset Link' }));
    expect(screen.getByText('Email address is required.')).toBeInTheDocument();

    // Invalid email -> inline validation error
    await user.type(screen.getByLabelText(/email address/i), 'invalid-email');
    await user.click(screen.getByRole('button', { name: 'Send Reset Link' }));
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();

    // Server 503 error (e.g., Resend not configured)
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        {
          success: false,
          message: 'Password reset email service is not configured.',
        },
        503
      )
    );

    await user.clear(screen.getByLabelText(/email address/i));
    await user.type(screen.getByLabelText(/email address/i), 'alice@example.com');
    await user.click(screen.getByRole('button', { name: 'Send Reset Link' }));

    await waitFor(() => {
      expect(screen.getByText('Request Failed')).toBeInTheDocument();
      expect(
        screen.getByText('Password reset email service is not configured.')
      ).toBeInTheDocument();
    });

    // Server 200 generic success message
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        success: true,
        message: 'If an account with that email exists, a password reset link has been sent.',
        data: null,
      })
    );

    await user.click(screen.getByRole('button', { name: 'Send Reset Link' }));

    await waitFor(() => {
      expect(screen.getByText('Check Your Email')).toBeInTheDocument();
      expect(
        screen.getByText(
          'If an account with that email exists, a password reset link has been sent.'
        )
      ).toBeInTheDocument();
    });
  });

  it('ResetPasswordPage handles missing token, validates passwords, and shows error/success states', async () => {
    const user = userEvent.setup();

    // Missing token
    window.history.pushState({}, '', '/reset-password');
    const { unmount } = render(<App />);
    expect(screen.getByText('Invalid Reset Link')).toBeInTheDocument();
    unmount();

    // Valid token query param
    window.history.pushState({}, '', '/reset-password?token=valid-raw-token');
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    render(<App />);

    // Mismatch / short password validation
    await user.type(screen.getByLabelText(/^new password/i), 'short');
    await user.type(screen.getByLabelText(/confirm new password/i), 'other');
    await user.click(screen.getByRole('button', { name: 'Reset Password' }));

    expect(screen.getByText('Password must be at least 8 characters.')).toBeInTheDocument();
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();

    // Expired/used token error from server (400)
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        {
          success: false,
          message: 'This password reset link is invalid, expired, or has already been used.',
        },
        400
      )
    );

    await user.clear(screen.getByLabelText(/^new password/i));
    await user.type(screen.getByLabelText(/^new password/i), 'NewPassword123');
    await user.clear(screen.getByLabelText(/confirm new password/i));
    await user.type(screen.getByLabelText(/confirm new password/i), 'NewPassword123');
    await user.click(screen.getByRole('button', { name: 'Reset Password' }));

    await waitFor(() => {
      expect(screen.getByText('Reset Failed')).toBeInTheDocument();
    });

    // Successful reset
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        success: true,
        message: 'Your password has been reset successfully. You can now sign in.',
        data: null,
      })
    );

    await user.click(screen.getByRole('button', { name: 'Reset Password' }));

    await waitFor(() => {
      expect(screen.getByText('Password Updated')).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Sign In with New Password' })
      ).toHaveAttribute('href', '/login');
    });
  });
});
