import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { Pagination } from '../components/Pagination';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('Pagination Component & Page-Reset Behavior', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('hides when totalPages <= 1 and handles prev/next & numbered page navigation with accessible attributes', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    const { rerender } = render(
      <Pagination
        pagination={{
          page: 1,
          limit: 10,
          total: 5,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        }}
        onPageChange={onPageChange}
      />
    );
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();

    rerender(
      <Pagination
        pagination={{
          page: 1,
          limit: 2,
          total: 5,
          totalPages: 3,
          hasNextPage: true,
          hasPrevPage: false,
        }}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page');

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(onPageChange).toHaveBeenCalledWith(2);

    rerender(
      <Pagination
        pagination={{
          page: 3,
          limit: 2,
          total: 5,
          totalPages: 3,
          hasNextPage: false,
          hasPrevPage: true,
        }}
        onPageChange={onPageChange}
      />
    );
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('ProviderSearchPage resets page back to 1 when filters change', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/providers?page=2');

    const requestedUrls: string[] = [];

    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();
      requestedUrls.push(url);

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
            data: {
              categories: [
                {
                  id: 'cat-1',
                  name: 'Plumbing',
                  slug: 'plumbing',
                  description: 'Pipes',
                  activeStatus: true,
                },
              ],
            },
          })
        );
      }

      return Promise.resolve(
        jsonResponse({
          success: true,
          message: 'OK',
          data: {
            items: [
              {
                id: 'prov-1',
                userId: 'u-1',
                name: 'Bob Plumber',
                category: { id: 'cat-1', name: 'Plumbing', slug: 'plumbing' },
                bioDescription: 'Licensed plumber.',
                servicesOffered: 'Pipe repair',
                serviceArea: 'DHA',
                contactPhone: '0300-1112233',
                availabilityStatus: 'AVAILABLE',
                availabilityNote: null,
                averageRating: 5,
                reviewCount: 2,
                createdAt: '2026-11-25T00:00:00.000Z',
                updatedAt: '2026-11-25T00:00:00.000Z',
              },
            ],
            pagination: {
              page: url.includes('page=2') ? 2 : 1,
              limit: 12,
              total: 15,
              totalPages: 2,
              hasNextPage: !url.includes('page=2'),
              hasPrevPage: url.includes('page=2'),
            },
          },
        })
      );
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Bob Plumber')).toBeInTheDocument();
    });
    expect(requestedUrls.some((u) => u.includes('/providers?page=2'))).toBe(true);

    await user.selectOptions(screen.getByLabelText(/category/i), 'plumbing');
    await user.click(screen.getByRole('button', { name: /^search$/i }));

    await waitFor(() => {
      expect(window.location.search).toBe('?category=plumbing');
    });
  });
});
