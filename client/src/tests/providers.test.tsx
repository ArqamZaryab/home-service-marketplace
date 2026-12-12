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

const sampleCategories = [
  {
    id: 'cat-1',
    name: 'Plumbing',
    slug: 'plumbing',
    description: 'Pipe repairs and tap installation.',
    activeStatus: true,
  },
  {
    id: 'cat-2',
    name: 'Electrical Work',
    slug: 'electrical-work',
    description: 'Wiring and breaker repairs.',
    activeStatus: true,
  },
];

const samplePlumber = {
  id: 'prov-profile-1',
  userId: 'prov-user-1',
  name: 'Bob Plumber',
  category: { id: 'cat-1', name: 'Plumbing', slug: 'plumbing' },
  bioDescription: 'Certified residential plumber with 8 years experience.',
  servicesOffered: 'Pipe repair, tap installation',
  serviceArea: 'DHA Phase 5',
  contactPhone: '0300-1112233',
  availabilityStatus: 'AVAILABLE',
  availabilityNote: 'Mon-Sat, 9am-6pm',
  averageRating: 4.5,
  reviewCount: 4,
  createdAt: '2026-11-25T00:00:00.000Z',
  updatedAt: '2026-11-25T00:00:00.000Z',
};

const sampleElectrician = {
  id: 'prov-profile-2',
  userId: 'prov-user-2',
  name: 'Sara Electrician',
  category: { id: 'cat-2', name: 'Electrical Work', slug: 'electrical-work' },
  bioDescription: 'Licensed residential electrician.',
  servicesOffered: 'Breaker repair, lighting setup',
  serviceArea: 'Gulberg III',
  contactPhone: '0300-4445566',
  availabilityStatus: 'BUSY',
  availabilityNote: null,
  averageRating: null,
  reviewCount: 0,
  createdAt: '2026-11-25T00:00:00.000Z',
  updatedAt: '2026-11-25T00:00:00.000Z',
};

describe('Categories & Provider Discovery UI (M2)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('redirects unauthenticated visitors away from /providers to Sign In', async () => {
    window.history.pushState({}, '', '/providers');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ success: false, message: 'Authentication token is missing.' }, 401)
    );

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(
      screen.queryByText('Your session has expired. Please sign in again.')
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Find Local Specialists')).not.toBeInTheDocument();
  });

  it('ProviderSearchPage filters by category and area and shows clear empty-results state', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/providers');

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
            data: { categories: sampleCategories },
          })
        );
      }

      if (url.includes('/providers?')) {
        if (url.includes('area=Clifton')) {
          return Promise.resolve(
            jsonResponse({
              success: true,
              message: 'Providers retrieved.',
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
        }
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Providers retrieved.',
            data: {
              items: [samplePlumber],
              pagination: {
                page: 1,
                limit: 12,
                total: 1,
                totalPages: 1,
                hasNextPage: false,
                hasPrevPage: false,
              },
            },
          })
        );
      }

      return Promise.resolve(
        jsonResponse({
          success: true,
          message: 'Providers retrieved.',
          data: {
            items: [samplePlumber, sampleElectrician],
            pagination: {
              page: 1,
              limit: 12,
              total: 2,
              totalPages: 1,
              hasNextPage: false,
              hasPrevPage: false,
            },
          },
        })
      );
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Bob Plumber')).toBeInTheDocument();
      expect(screen.getByText('Sara Electrician')).toBeInTheDocument();
    });

    // Filter by category Plumbing -> shows Bob Plumber only
    await user.selectOptions(screen.getByLabelText(/category/i), 'plumbing');
    await user.click(screen.getByRole('button', { name: /^search$/i }));

    await waitFor(() => {
      expect(screen.getByText('Bob Plumber')).toBeInTheDocument();
      expect(screen.queryByText('Sara Electrician')).not.toBeInTheDocument();
    });

    // Filter by unmatched area -> shows clear "No matching providers found" message
    await user.type(screen.getByLabelText(/service area/i), 'Clifton');
    await user.click(screen.getByRole('button', { name: /^search$/i }));

    await waitFor(() => {
      expect(screen.getByText('No specialists match those filters yet')).toBeInTheDocument();
    });
  });

  it('ProviderDetailPage displays full provider profile, contact info, availability, and rating summary', async () => {
    window.history.pushState({}, '', `/providers/${samplePlumber.id}`);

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

      if (url.endsWith('/reviews')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Provider reviews retrieved.',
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

      return Promise.resolve(
        jsonResponse({
          success: true,
          message: 'Provider details retrieved.',
          data: { provider: samplePlumber },
        })
      );
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Bob Plumber' })).toBeInTheDocument();
    });
    expect(screen.getByRole('heading', { name: 'Book & Contact' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /0300-1112233/i })).toHaveAttribute(
      'href',
      'tel:0300-1112233'
    );
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText(/DHA Phase 5/i)).toBeInTheDocument();
    expect(screen.getByText(/Mon-Sat, 9am-6pm/i)).toBeInTheDocument();
    expect(screen.getByText(/4\.5/)).toBeInTheDocument();
    expect(screen.getByText(/\(4 reviews\)/i)).toBeInTheDocument();
  });

  it('ProviderSearchPage displays removable active filter chips and clears filters back to page 1', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/providers?category=plumbing&area=DHA&q=pipe&page=2');

    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/auth/me')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'OK',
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
            message: 'OK',
            data: { categories: sampleCategories },
          })
        );
      }
      return Promise.resolve(
        jsonResponse({
          success: true,
          message: 'OK',
          data: {
            items: [samplePlumber],
            pagination: {
              page: 1,
              limit: 12,
              total: 1,
              totalPages: 1,
              hasNextPage: false,
              hasPrevPage: false,
            },
          },
        })
      );
    });

    render(<App />);

    expect(
      await screen.findByRole('button', { name: /Remove Area filter DHA/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Remove Category filter Plumbing/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Remove Keyword filter pipe/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Remove Area filter DHA/i }));
    await waitFor(() => {
      expect(window.location.search).toBe('?category=plumbing&q=pipe');
    });

    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    await waitFor(() => {
      expect(window.location.search).toBe('');
    });
  });

  it('ProviderProfilePage validates required fields and saves valid provider profile', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/provider/profile');

    vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = typeof input === 'string' ? input : input.toString();

      if (url.endsWith('/auth/me')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Authenticated user retrieved.',
            data: {
              user: {
                id: 'prov-user-1',
                name: 'Bob Plumber',
                email: 'bob@example.com',
                phone: '0300-1112233',
                role: 'PROVIDER',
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
            data: { categories: sampleCategories },
          })
        );
      }

      if (url.endsWith('/providers/me') && (!init || init.method === 'GET')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Provider profile retrieved.',
            data: { provider: null },
          })
        );
      }

      if (url.endsWith('/providers/me') && init?.method === 'PUT') {
        const parsed = JSON.parse(String(init.body ?? '{}')) as { availabilityStatus?: string };
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Provider profile saved.',
            data: {
              provider: {
                ...samplePlumber,
                availabilityStatus: parsed.availabilityStatus ?? 'AVAILABLE',
                activeStatus: true,
                isComplete: true,
              },
            },
          })
        );
      }

      return Promise.resolve(jsonResponse({ success: true, message: 'OK', data: {} }));
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Complete Your Profile')).toBeInTheDocument();
    });

    // Submit empty form -> inline validation feedback
    await user.click(screen.getByRole('button', { name: /save profile/i }));
    expect(screen.getByText('Service category is required.')).toBeInTheDocument();
    expect(screen.getByText('Service area is required.')).toBeInTheDocument();
    expect(screen.getByText('Contact phone must be at least 7 characters.')).toBeInTheDocument();
    expect(screen.getByText('Services offered is required.')).toBeInTheDocument();
    expect(
      screen.getByText('Bio description must be at least 10 characters.')
    ).toBeInTheDocument();

    // Fill required fields and save
    await user.selectOptions(screen.getByLabelText(/primary service category/i), 'cat-1');
    await user.type(screen.getByLabelText(/service area/i), 'DHA Phase 5');
    await user.type(screen.getByLabelText(/business contact phone/i), '0300-1112233');
    await user.type(screen.getByLabelText(/services offered/i), 'Pipe repair, tap installation');
    await user.type(
      screen.getByLabelText(/bio & experience/i),
      'Certified residential plumber with 8 years experience.'
    );
    await user.click(screen.getByRole('radio', { name: /busy/i }));
    expect(screen.getByRole('radio', { name: /busy/i })).toBeChecked();
    await user.click(screen.getByRole('button', { name: /save profile/i }));

    await waitFor(() => {
      expect(screen.getByText('Your provider profile has been saved.')).toBeInTheDocument();
      expect(screen.getByText('Provider listing changes published.')).toBeInTheDocument();
    });
  });
});
