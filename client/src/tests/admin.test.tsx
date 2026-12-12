import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const adminUser = {
  id: 'admin-1',
  name: 'Platform Admin',
  email: 'admin@homeservice.local',
  phone: null,
  role: 'ADMIN',
  accountStatus: 'ACTIVE',
};

const initialCategories = [
  {
    id: 'cat-1',
    name: 'Plumbing',
    slug: 'plumbing',
    description: 'Pipe repairs and tap installation.',
    activeStatus: true,
    providerCount: 1,
    createdAt: '2026-11-25T00:00:00.000Z',
  },
];

const initialProviders = [
  {
    id: 'prov-1',
    userId: 'user-prov-1',
    name: 'Bob Plumber',
    email: 'bob@example.com',
    accountStatus: 'ACTIVE',
    category: {
      id: 'cat-1',
      name: 'Plumbing',
      slug: 'plumbing',
      activeStatus: true,
    },
    serviceArea: 'Downtown',
    contactPhone: '+15550101122',
    availabilityStatus: 'AVAILABLE',
    activeStatus: true,
    requestCount: 3,
    reviewCount: 2,
    updatedAt: '2026-11-25T00:00:00.000Z',
  },
];

describe('Admin Dashboard & Moderation Flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/admin');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('blocks non-admin users from /admin with Access Denied', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;
      if (url.endsWith('/auth/me')) {
        return jsonResponse({
          success: true,
          message: 'OK',
          data: {
            user: { ...adminUser, id: 'cust-1', name: 'Customer', role: 'CUSTOMER' },
          },
        });
      }
      if (url.endsWith('/categories')) {
        return jsonResponse({
          success: true,
          message: 'OK',
          data: { categories: [] },
        });
      }
      return jsonResponse({ success: false, message: 'Not found' }, 404);
    });

    render(<App />);

    expect(
      await screen.findByText(/You do not have permission to view this page/i)
    ).toBeInTheDocument();
  });

  it('allows ADMIN to create a category and deactivate a provider listing with confirmation', async () => {
    const user = userEvent.setup();

    let categoriesState = [...initialCategories];
    let providersState = [...initialProviders];

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;
      const method = init?.method ?? 'GET';

      if (url.endsWith('/auth/me')) {
        return jsonResponse({
          success: true,
          message: 'OK',
          data: { user: adminUser },
        });
      }
      if (url.includes('/admin/categories') && method === 'GET') {
        return jsonResponse({
          success: true,
          message: 'OK',
          data: {
            items: categoriesState,
            pagination: {
              page: 1,
              limit: 20,
              total: categoriesState.length,
              totalPages: categoriesState.length > 0 ? 1 : 0,
              hasNextPage: false,
              hasPrevPage: false,
            },
          },
        });
      }
      if (url.endsWith('/admin/categories') && method === 'POST') {
        const body = JSON.parse(String(init?.body ?? '{}'));
        const created = {
          id: 'cat-2',
          name: body.name,
          slug: body.slug ?? 'hvac-cooling',
          description: body.description,
          activeStatus: true,
          providerCount: 0,
          createdAt: '2026-11-28T00:00:00.000Z',
        };
        categoriesState = [...categoriesState, created];
        return jsonResponse(
          { success: true, message: 'Created', data: { category: created } },
          201
        );
      }
      if (url.includes('/admin/providers') && !url.endsWith('/status') && method === 'GET') {
        return jsonResponse({
          success: true,
          message: 'OK',
          data: {
            items: providersState,
            pagination: {
              page: 1,
              limit: 20,
              total: providersState.length,
              totalPages: providersState.length > 0 ? 1 : 0,
              hasNextPage: false,
              hasPrevPage: false,
            },
          },
        });
      }
      if (url.endsWith('/admin/providers/prov-1/status') && method === 'PATCH') {
        const body = JSON.parse(String(init?.body ?? '{}'));
        providersState = providersState.map((p) =>
          p.id === 'prov-1' ? { ...p, activeStatus: body.activeStatus } : p
        );
        return jsonResponse({
          success: true,
          message: 'Updated',
          data: { provider: providersState[0] },
        });
      }

      return jsonResponse({ success: false, message: 'Unexpected call' }, 404);
    });

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Admin Dashboard' })).toBeInTheDocument();
    expect((await screen.findAllByText('Bob Plumber')).length).toBeGreaterThanOrEqual(1);

    // Create a new category
    await user.type(screen.getByLabelText(/Category Name/i), 'HVAC & Cooling');
    await user.type(
      screen.getByLabelText(/Description/i),
      'Air conditioning and heating repairs.'
    );
    await user.click(screen.getByRole('button', { name: 'Create Category' }));

    expect(await screen.findByText('HVAC & Cooling')).toBeInTheDocument();
    expect(screen.getByText('Category "HVAC & Cooling" created.')).toBeInTheDocument();

    // Deactivate provider listing via ConfirmModal
    const deactivateButtons = screen.getAllByRole('button', { name: 'Deactivate' });
    await user.click(deactivateButtons[deactivateButtons.length - 1]);

    expect(
      await screen.findByRole('dialog', { name: 'Deactivate Provider Listing' })
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Deactivate Listing' }));

    expect((await screen.findAllByText('Inactive')).length).toBeGreaterThanOrEqual(1);

    // Filter pills update pressed state for ALL / ACTIVE / INACTIVE moderation views
    const activeFilterBtn = screen.getByRole('button', { name: /^Active$/i });
    await user.click(activeFilterBtn);
    expect(activeFilterBtn).toHaveAttribute('aria-pressed', 'true');
  });
});
