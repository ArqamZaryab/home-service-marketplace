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

const sampleCustomer = {
  id: 'cust-1',
  name: 'Alice Customer',
  email: 'alice@example.com',
  phone: null,
  role: 'CUSTOMER',
  accountStatus: 'ACTIVE',
  createdAt: '2026-11-25T00:00:00.000Z',
  updatedAt: '2026-11-25T00:00:00.000Z',
};

const sampleProvider = {
  id: 'prov-1',
  name: 'Bob Provider',
  email: 'bob@example.com',
  phone: '03001234567',
  role: 'PROVIDER',
  accountStatus: 'ACTIVE',
  createdAt: '2026-11-25T00:00:00.000Z',
  updatedAt: '2026-11-25T00:00:00.000Z',
};

describe('Authentication UI & Role-Based Access (M1)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('LoginPage validates inputs, shows loading state, and displays server 401 error', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/login');

    let resolveLogin!: (value: Response) => void;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/auth/me')) {
        return Promise.resolve(
          jsonResponse({ success: false, message: 'Authentication token is missing.' }, 401)
        );
      }
      return new Promise<Response>((resolve) => {
        resolveLogin = resolve;
      });
    });

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(
      screen.queryByText('Your session has expired. Please sign in again.')
    ).not.toBeInTheDocument();

    // Submit empty form -> inline validation errors
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(screen.getByText('Email address is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();

    // Fill valid inputs and submit -> loading disabled state -> server 401 alert
    await user.type(screen.getByLabelText(/email address/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByRole('button', { name: /sign in/i })).toBeDisabled();
    const loginCallInit = fetchMock.mock.calls.find(([input]) =>
      input.toString().endsWith('/auth/login')
    )?.[1];
    expect(loginCallInit?.credentials).toBe('include');
    expect(new Headers(loginCallInit?.headers).get('X-Requested-With')).toBe('XMLHttpRequest');

    resolveLogin(
      jsonResponse(
        {
          success: false,
          message: 'Invalid email or password.',
        },
        401
      )
    );

    await waitFor(() => {
      expect(screen.getByText('Invalid email or password.')).toBeInTheDocument();
    });
  });

  it('RegisterPage enforces validation rules and shows server 409 conflict error', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/register');

    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/auth/me')) {
        return Promise.resolve(
          jsonResponse({ success: false, message: 'Authentication token is missing.' }, 401)
        );
      }
      return Promise.resolve(
        jsonResponse(
          {
            success: false,
            message: 'An account with this email already exists.',
          },
          409
        )
      );
    });

    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Create your account' })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/full name/i), 'A');
    await user.type(screen.getByLabelText(/email address/i), 'bad-email');
    await user.type(screen.getByLabelText(/^password/i), 'short');
    await user.type(screen.getByLabelText(/confirm password/i), 'different');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(screen.getByText('Full name must be at least 2 characters.')).toBeInTheDocument();
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Password must be at least 8 characters.')).toBeInTheDocument();
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();

    // Fix fields, select PROVIDER role, submit -> 409 error displayed
    await user.clear(screen.getByLabelText(/full name/i));
    await user.type(screen.getByLabelText(/full name/i), 'Bob Provider');
    await user.clear(screen.getByLabelText(/email address/i));
    await user.type(screen.getByLabelText(/email address/i), 'bob@example.com');
    await user.clear(screen.getByLabelText(/^password/i));
    await user.type(screen.getByLabelText(/^password/i), 'Password123');
    await user.clear(screen.getByLabelText(/confirm password/i));
    await user.type(screen.getByLabelText(/confirm password/i), 'Password123');
    await user.click(screen.getByRole('radio', { name: /service specialist/i }));
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(
        screen.getByText('An account with this email already exists.')
      ).toBeInTheDocument();
    });
  });

  it('restores cookie session across refresh, sends credentials + CSRF header, never stores tokens in localStorage, and enforces RoleGuard', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/provider');

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/auth/me')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Authenticated user retrieved.',
            data: { user: sampleCustomer },
          })
        );
      }
      if (url.endsWith('/auth/logout')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Signed out successfully.',
            data: null,
          })
        );
      }
      if (url.endsWith('/auth/login')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Signed in successfully.',
            data: { user: sampleProvider },
          })
        );
      }
      return Promise.resolve(
        jsonResponse({
          success: true,
          message: 'Service is healthy.',
          data: { status: 'ok', database: 'connected', timestamp: '2026-11-25T00:00:00.000Z' },
        })
      );
    });

    render(<App />);

    // Customer visiting /provider is blocked by RoleGuard and sees Customer nav link
    await waitFor(() => {
      expect(screen.getByText('Access Denied')).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: 'Customer Dashboard' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Provider Workspace' })).not.toBeInTheDocument();
    const meCallInit = fetchMock.mock.calls.find(([input]) =>
      input.toString().endsWith('/auth/me')
    )?.[1];
    expect(meCallInit?.credentials).toBe('include');

    // Sign out clears session and returns to Sign In
    await user.click(screen.getByRole('button', { name: /sign out/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    });
    const logoutCallInit = fetchMock.mock.calls.find(([input]) =>
      input.toString().endsWith('/auth/logout')
    )?.[1];
    expect(logoutCallInit?.credentials).toBe('include');
    expect(new Headers(logoutCallInit?.headers).get('X-Requested-With')).toBe('XMLHttpRequest');
    expect(window.localStorage.getItem('hsm_auth_token')).toBeNull();
    expect(window.localStorage.getItem('hsm_access_token')).toBeNull();

    // Provider sign-in renders Provider Workspace link & page without touching localStorage
    await user.type(screen.getByLabelText(/email address/i), 'bob@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Provider Workspace' })).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: 'Provider Workspace' })).toBeInTheDocument();
    expect(window.localStorage.getItem('hsm_auth_token')).toBeNull();
    expect(window.localStorage.getItem('hsm_access_token')).toBeNull();
  });
});
