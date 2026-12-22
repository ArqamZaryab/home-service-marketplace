import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('Authentication-First Entry Experience', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the split-screen Sign In page at / for unauthenticated visitors without marketplace links', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ success: false, message: 'Authentication token is missing.' }, 401)
    );

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(
      screen.queryByText('Your session has expired. Please sign in again.')
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Forgot Password?' })).toHaveAttribute(
      'href',
      '/forgot-password'
    );
    expect(screen.getByRole('link', { name: 'Create Account' })).toHaveAttribute(
      'href',
      '/register'
    );

    // Marketplace sections/links must not appear before authentication
    expect(screen.queryByRole('link', { name: /find providers/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/service categories/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/customer dashboard/i)).not.toBeInTheDocument();

    // Split-screen editorial auth stage and dual-layer craftsman reveal render
    expect(screen.getByTestId('auth-stage-card')).toBeInTheDocument();
    expect(screen.getByTestId('craftsman-reveal')).toBeInTheDocument();
    expect(screen.getByText(/Craftsmanship\./i)).toBeInTheDocument();
    expect(screen.getByText(/06 TRADES/i)).toBeInTheDocument();
  });

  it('redirects authenticated customers from / to Customer Dashboard with categories and marketplace links', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();

      if (url.endsWith('/auth/me')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Authenticated user retrieved.',
            data: {
              user: {
                id: 'cust-1',
                name: 'Alice Customer',
                email: 'alice@example.com',
                phone: null,
                role: 'CUSTOMER',
                accountStatus: 'ACTIVE',
                createdAt: '2026-11-25T00:00:00.000Z',
                updatedAt: '2026-11-25T00:00:00.000Z',
              },
            },
          })
        );
      }

      if (url.endsWith('/categories')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Categories retrieved.',
            data: {
              categories: [
                {
                  id: 'cat-1',
                  name: 'Plumbing',
                  slug: 'plumbing',
                  description: 'Pipe repairs and tap installation.',
                  activeStatus: true,
                },
              ],
            },
          })
        );
      }

      return Promise.resolve(jsonResponse({ success: true, message: 'OK', data: {} }));
    });

    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Customer Dashboard' })
      ).toBeInTheDocument();
      expect(screen.getByText('Service Categories')).toBeInTheDocument();
      expect(screen.getByText('Plumbing')).toBeInTheDocument();
    });

    expect(screen.getAllByRole('link', { name: 'Find Providers' }).length).toBeGreaterThanOrEqual(
      1
    );
  });
});
