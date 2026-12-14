import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { Textarea } from '../components/Textarea';
import { ConfirmModal } from '../components/ui';
import { ReviewFormModal } from '../features/reviews/components/ReviewFormModal';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const sampleCustomerUser = {
  id: 'cust-1',
  name: 'Alice Customer',
  email: 'alice@example.com',
  phone: null,
  role: 'CUSTOMER',
  accountStatus: 'ACTIVE',
  createdAt: '2026-11-25T00:00:00.000Z',
  updatedAt: '2026-11-25T00:00:00.000Z',
};

describe('M6 Batch 3: Resilience, WCAG 2.1 AA, Abortable Search & Redirects', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('clears auth state and shows session-expired banner on 401 for authenticated non-auth requests, but not on failed login', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/requests');

    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/auth/me')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'OK',
            data: { user: sampleCustomerUser },
          })
        );
      }
      if (url.includes('/requests/mine')) {
        return Promise.resolve(
          jsonResponse({ success: false, message: 'Token expired.' }, 401)
        );
      }
      if (url.endsWith('/auth/login')) {
        return Promise.resolve(
          jsonResponse({ success: false, message: 'Invalid email or password.' }, 401)
        );
      }
      return Promise.resolve(jsonResponse({ success: true, message: 'OK', data: {} }));
    });

    render(<App />);

    expect(
      await screen.findByText('Your session has expired. Please sign in again.')
    ).toBeInTheDocument();
    expect(window.localStorage.getItem('hsm_auth_token')).toBeNull();
    expect(window.localStorage.getItem('hsm_access_token')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();

    // Failed login 401 must show Sign In Failed and NOT session-expired banner
    await user.type(screen.getByLabelText(/email address/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'WrongPassword');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Invalid email or password.')).toBeInTheDocument();
    expect(
      screen.queryByText('Your session has expired. Please sign in again.')
    ).not.toBeInTheDocument();
  });

  it('ErrorBoundary catches render errors, displays recovery card, and resets cleanly via Go to Home', async () => {
    const user = userEvent.setup();
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    let shouldThrow = true;
    function BuggyChild() {
      if (shouldThrow) {
        throw new Error('Unexpected render crash');
      }
      return <div>Recovered Home Screen</div>;
    }

    render(
      <ErrorBoundary
        onGoHome={() => {
          shouldThrow = false;
        }}
      >
        <BuggyChild />
      </ErrorBoundary>
    );

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload Page' })).toBeInTheDocument();
    expect(consoleErrorSpy).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Go to Home' }));
    expect(screen.getByText('Recovered Home Screen')).toBeInTheDocument();
  });

  it('ConfirmModal traps Tab/Shift+Tab focus inside the dialog and restores focus to trigger button on close', async () => {
    const user = userEvent.setup();

    function ModalHarness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Open Confirm
          </button>
          <ConfirmModal
            isOpen={open}
            title="Confirm Action"
            description="Proceed carefully."
            confirmLabel="Proceed"
            cancelLabel="Dismiss"
            onConfirm={() => setOpen(false)}
            onCancel={() => setOpen(false)}
          />
        </div>
      );
    }

    render(<ModalHarness />);

    const trigger = screen.getByRole('button', { name: 'Open Confirm' });
    await user.click(trigger);

    const dismissButton = screen.getByRole('button', { name: 'Dismiss' });
    const proceedButton = screen.getByRole('button', { name: 'Proceed' });

    expect(dismissButton).toHaveFocus();

    await user.tab();
    expect(proceedButton).toHaveFocus();

    await user.tab();
    expect(dismissButton).toHaveFocus();

    await user.tab({ shift: true });
    expect(proceedButton).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('Textarea binds aria-invalid & aria-describedby and ReviewFormModal star radiogroup supports ArrowRight/ArrowLeft navigation', async () => {
    const user = userEvent.setup();

    render(<Textarea label="Job Notes" error="Notes are required." />);
    const textarea = screen.getByLabelText(/job notes/i);
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    const describedById = textarea.getAttribute('aria-describedby');
    expect(describedById).toBeTruthy();
    expect(document.getElementById(describedById as string)).toHaveTextContent(
      'Notes are required.'
    );

    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <ReviewFormModal
        isOpen={true}
        providerName="Bob Plumber"
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    const radiogroup = screen.getByRole('radiogroup', { name: 'Service rating' });
    expect(radiogroup).toBeInTheDocument();

    const star5 = screen.getByRole('radio', { name: '5 stars' });
    const star4 = screen.getByRole('radio', { name: '4 stars' });
    expect(star5).toHaveAttribute('aria-checked', 'true');

    star5.focus();
    fireEvent.keyDown(star5, { key: 'ArrowLeft' });
    expect(star4).toHaveAttribute('aria-checked', 'true');
    expect(star4).toHaveFocus();

    fireEvent.keyDown(star4, { key: 'ArrowRight' });
    expect(star5).toHaveAttribute('aria-checked', 'true');
    expect(star5).toHaveFocus();

    await user.click(star4);
    expect(star4).toHaveAttribute('aria-checked', 'true');
  });

  it('ProviderSearchPage passes AbortSignal, debounces typing by 300ms, and ignores AbortError', async () => {
    window.history.pushState({}, '', '/providers');

    const signals: Array<AbortSignal | undefined> = [];

    vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = typeof input === 'string' ? input : input.toString();

      if (url.endsWith('/auth/me')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'OK',
            data: { user: sampleCustomerUser },
          })
        );
      }

      if (url.endsWith('/categories')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'OK',
            data: { categories: [] },
          })
        );
      }

      signals.push(init?.signal ?? undefined);

      // Keep second search slow until aborted to verify AbortError handling
      if (url.includes('q=pl')) {
        return new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted.', 'AbortError'));
          });
        });
      }

      return Promise.resolve(
        jsonResponse({
          success: true,
          message: 'OK',
          data: {
            items: [],
            pagination: {
              page: 1,
              limit: 12,
              total: 0,
              totalPages: 0,
              hasNextPage: false,
              hasPrevPage: false,
            },
          },
        })
      );
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('No specialists match those filters yet')).toBeInTheDocument();
    });
    expect(signals[0]).toBeInstanceOf(AbortSignal);

    const keywordInput = screen.getByLabelText(/keyword/i);
    fireEvent.change(keywordInput, { target: { value: 'pl' } });

    await waitFor(
      () => {
        expect(signals.length).toBeGreaterThanOrEqual(2);
      },
      { timeout: 1000 }
    );

    const slowSignal = signals[1];
    fireEvent.change(keywordInput, { target: { value: 'wiring' } });

    await waitFor(
      () => {
        expect(slowSignal?.aborted).toBe(true);
        expect(signals.length).toBeGreaterThanOrEqual(3);
      },
      { timeout: 1000 }
    );

    expect(screen.queryByText('Search Failed')).not.toBeInTheDocument();
  });

  it('RegisterPage redirects newly registered CUSTOMER back to deep-linked state.from (/providers/42)', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/providers/42');

    vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/auth/me')) {
        return Promise.resolve(
          jsonResponse({ success: false, message: 'Authentication token is missing.' }, 401)
        );
      }
      if (url.endsWith('/auth/register') && init?.method === 'POST') {
        return Promise.resolve(
          jsonResponse(
            {
              success: true,
              message: 'Registered.',
              data: { user: sampleCustomerUser },
            },
            201
          )
        );
      }
      if (url.endsWith('/providers/42')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'OK',
            data: {
              provider: {
                id: '42',
                userId: 'prov-user-42',
                name: 'Deep Link Plumber',
                category: { id: 'cat-1', name: 'Plumbing', slug: 'plumbing' },
                bioDescription: 'Licensed plumber.',
                servicesOffered: 'Pipe repair',
                serviceArea: 'Downtown',
                contactPhone: '0300-1112233',
                availabilityStatus: 'AVAILABLE',
                availabilityNote: null,
                averageRating: null,
                reviewCount: 0,
                createdAt: '2026-11-25T00:00:00.000Z',
                updatedAt: '2026-11-25T00:00:00.000Z',
              },
            },
          })
        );
      }
      if (url.includes('/providers/42/reviews')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'OK',
            data: {
              items: [],
              pagination: {
                page: 1,
                limit: 10,
                total: 0,
                totalPages: 0,
                hasNextPage: false,
                hasPrevPage: false,
              },
            },
          })
        );
      }
      return Promise.resolve(jsonResponse({ success: true, message: 'OK', data: {} }));
    });

    render(<App />);

    // ProtectedRoute redirected to /login with state.from=/providers/42
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(
      screen.queryByText('Your session has expired. Please sign in again.')
    ).not.toBeInTheDocument();

    // Navigate to Register via Create Account link preserving state.from
    await user.click(screen.getByRole('link', { name: /create an account/i }));
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/full name/i), 'Alice Customer');
    await user.type(screen.getByLabelText(/email address/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/^password/i), 'Password123');
    await user.type(screen.getByLabelText(/confirm password/i), 'Password123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(
      await screen.findByRole('heading', { name: 'Deep Link Plumber' })
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/providers/42');
  });

  it('surfaces a diagnostic routing error when an API call receives HTML instead of JSON', async () => {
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
        new Response('<!doctype html><html><body>SPA</body></html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        })
      );
    });

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Create your account' })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/full name/i), 'Alice Customer');
    await user.type(screen.getByLabelText(/email address/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/^password/i), 'Password123');
    await user.type(screen.getByLabelText(/confirm password/i), 'Password123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(
      await screen.findByText(/API route returned HTML instead of JSON/i)
    ).toBeInTheDocument();
  });
});
