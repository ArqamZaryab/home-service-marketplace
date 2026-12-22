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

const sampleCustomerUser = {
  id: 'cust-1',
  name: 'Alice Customer',
  email: 'alice@example.com',
  phone: '0300-1110000',
  role: 'CUSTOMER',
  accountStatus: 'ACTIVE',
  createdAt: '2026-11-25T00:00:00.000Z',
  updatedAt: '2026-11-25T00:00:00.000Z',
};

const sampleProviderListing = {
  id: 'prov-profile-1',
  userId: 'prov-user-1',
  name: 'Bob Plumber',
  category: { id: 'cat-1', name: 'Plumbing', slug: 'plumbing' },
  bioDescription: 'Certified residential plumber.',
  servicesOffered: 'Pipe repair, tap installation',
  serviceArea: 'DHA Phase 5',
  contactPhone: '0300-1112233',
  availabilityStatus: 'AVAILABLE',
  availabilityNote: 'Mon-Sat, 9am-6pm',
  averageRating: 5,
  reviewCount: 1,
  createdAt: '2026-11-25T00:00:00.000Z',
  updatedAt: '2026-11-25T00:00:00.000Z',
};

function makeCompletedRequest(review: Record<string, unknown> | null = null) {
  return {
    id: 'req-1',
    customerId: 'cust-1',
    providerId: 'prov-profile-1',
    serviceDescription: 'Kitchen sink drain repaired.',
    preferredTime: 'Yesterday 10:00 AM',
    contactPhone: '0300-1110000',
    serviceAddress: 'House 42, Street 8, DHA Phase 5',
    status: 'COMPLETED',
    customer: { id: 'cust-1', name: 'Alice Customer' },
    provider: {
      id: 'prov-profile-1',
      name: 'Bob Plumber',
      serviceArea: 'DHA Phase 5',
      contactPhone: '0300-1112233',
      category: { id: 'cat-1', name: 'Plumbing', slug: 'plumbing' },
    },
    review,
    createdAt: '2026-11-27T10:00:00.000Z',
    updatedAt: '2026-11-27T11:00:00.000Z',
  };
}

describe('Ratings & Reviews UI (M4)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('Customer writes, edits, and deletes a review via ConfirmModal on a COMPLETED request', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/requests');

    const createdReview = {
      id: 'rev-1',
      requestId: 'req-1',
      providerId: 'prov-profile-1',
      rating: 4,
      comment: 'Very tidy and reliable plumbing work.',
      customer: { id: 'cust-1', name: 'Alice Customer' },
      createdAt: '2026-11-27T12:00:00.000Z',
      updatedAt: '2026-11-27T12:00:00.000Z',
    };

    const deleteSpy = vi.fn();

    vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = typeof input === 'string' ? input : input.toString();

      if (url.endsWith('/auth/me')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Authenticated user retrieved.',
            data: { user: sampleCustomerUser },
          })
        );
      }

      if (url.endsWith('/requests/mine')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Requests retrieved.',
            data: {
              items: [makeCompletedRequest(null)],
              pagination: {
                page: 1,
                limit: 10,
                total: 1,
                totalPages: 1,
                hasNextPage: false,
                hasPrevPage: false,
              },
            },
          })
        );
      }

      if (url.endsWith('/reviews') && init?.method === 'POST') {
        return Promise.resolve(
          jsonResponse(
            {
              success: true,
              message: 'Review submitted successfully.',
              data: { review: createdReview },
            },
            201
          )
        );
      }

      if (url.endsWith('/reviews/rev-1') && init?.method === 'PATCH') {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Review updated successfully.',
            data: {
              review: {
                ...createdReview,
                rating: 5,
                comment: 'Updated: flawless sink repair!',
              },
            },
          })
        );
      }

      if (url.endsWith('/reviews/rev-1') && init?.method === 'DELETE') {
        deleteSpy();
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Review deleted successfully.',
            data: null,
          })
        );
      }

      return Promise.resolve(jsonResponse({ success: true, message: 'OK', data: {} }));
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Write Review' })).toBeInTheDocument();
    });

    // Open review modal and test inline validation
    await user.click(screen.getByRole('button', { name: 'Write Review' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Submit Review' }));
    expect(
      screen.getByText('Review comment must be at least 5 characters.')
    ).toBeInTheDocument();

    // Select 4 stars and submit valid review
    await user.click(screen.getByRole('radio', { name: '4 stars' }));
    await user.type(
      screen.getByLabelText(/written review/i),
      'Very tidy and reliable plumbing work.'
    );
    await user.click(screen.getByRole('button', { name: 'Submit Review' }));

    await waitFor(() => {
      expect(screen.getByText('Review saved successfully.')).toBeInTheDocument();
      expect(
        screen.getByText('Very tidy and reliable plumbing work.')
      ).toBeInTheDocument();
    });

    // Edit review
    await user.click(screen.getByRole('button', { name: 'Edit Review' }));
    await user.click(screen.getByRole('radio', { name: '5 stars' }));
    await user.clear(screen.getByLabelText(/written review/i));
    await user.type(
      screen.getByLabelText(/written review/i),
      'Updated: flawless sink repair!'
    );
    await user.click(screen.getByRole('button', { name: 'Update Review' }));

    await waitFor(() => {
      expect(
        screen.getByText('Updated: flawless sink repair!')
      ).toBeInTheDocument();
    });

    // Delete review gated by ConfirmModal
    await user.click(screen.getByRole('button', { name: 'Delete Review' }));
    expect(screen.getByText('Delete Review?')).toBeInTheDocument();
    expect(deleteSpy).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Yes, Delete Review' }));

    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Review deleted successfully.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Write Review' })).toBeInTheDocument();
    });
  });

  it('ProviderDetailPage renders verified customer reviews list', async () => {
    window.history.pushState({}, '', `/providers/${sampleProviderListing.id}`);

    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : input.toString();

      if (url.endsWith('/auth/me')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Authenticated user retrieved.',
            data: { user: sampleCustomerUser },
          })
        );
      }

      if (url.endsWith('/reviews')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Provider reviews retrieved.',
            data: {
              items: [
                {
                  id: 'rev-1',
                  requestId: 'req-1',
                  providerId: sampleProviderListing.id,
                  rating: 5,
                  comment: 'Arrived on time and solved the leak immediately.',
                  customer: { id: 'cust-1', name: 'Alice Customer' },
                  createdAt: '2026-11-27T12:00:00.000Z',
                  updatedAt: '2026-11-27T12:00:00.000Z',
                },
              ],
              pagination: {
                page: 1,
                limit: 10,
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
          message: 'Provider details retrieved.',
          data: { provider: sampleProviderListing },
        })
      );
    });

    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Customer Reviews' })
      ).toBeInTheDocument();
      expect(
        screen.getByText('Arrived on time and solved the leak immediately.')
      ).toBeInTheDocument();
    });
    expect(screen.getByTestId('review-card-own')).toHaveTextContent('Alice Customer');
    expect(screen.getByTestId('review-card-own')).toHaveTextContent('YOU');
  });
});
