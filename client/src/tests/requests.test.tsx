import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { RequestTimeline } from '../features/requests/RequestTimeline';
import { RequestStatusStepper } from '../features/requests/components/RequestStatusStepper';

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

const sampleProviderUser = {
  id: 'prov-user-1',
  name: 'Bob Plumber',
  email: 'bob@example.com',
  phone: '0300-1112233',
  role: 'PROVIDER',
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
  averageRating: null,
  reviewCount: 0,
  createdAt: '2026-11-25T00:00:00.000Z',
  updatedAt: '2026-11-25T00:00:00.000Z',
};

function makeRequest(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    id: 'req-1',
    customerId: 'cust-1',
    providerId: 'prov-profile-1',
    serviceDescription: 'Kitchen sink drain is leaking.',
    preferredTime: 'Tomorrow 10:00 AM',
    contactPhone: '0300-1110000',
    serviceAddress: 'House 42, Street 8, DHA Phase 5',
    status: 'PENDING',
    customer: { id: 'cust-1', name: 'Alice Customer' },
    provider: {
      id: 'prov-profile-1',
      name: 'Bob Plumber',
      serviceArea: 'DHA Phase 5',
      contactPhone: '0300-1112233',
      category: { id: 'cat-1', name: 'Plumbing', slug: 'plumbing' },
    },
    createdAt: '2026-11-27T10:00:00.000Z',
    updatedAt: '2026-11-27T10:00:00.000Z',
    ...overrides,
  };
}

describe('Service Request Workflow & Tracking UI (M3)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('Customer opens RequestFormModal from ProviderDetailPage, sees validation errors, and submits request', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', `/providers/${sampleProviderListing.id}`);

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

      if (url.endsWith(`/providers/${sampleProviderListing.id}`)) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Provider details retrieved.',
            data: { provider: sampleProviderListing },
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

      if (url.endsWith('/requests') && init?.method === 'POST') {
        return Promise.resolve(
          jsonResponse(
            {
              success: true,
              message: 'Service request submitted successfully.',
              data: { request: makeRequest() },
            },
            201
          )
        );
      }

      return Promise.resolve(jsonResponse({ success: true, message: 'OK', data: {} }));
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Request Service' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Request Service' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Submit empty form -> inline validation errors
    await user.click(screen.getByRole('button', { name: 'Submit Request' }));
    expect(
      screen.getByText('Service description must be at least 10 characters.')
    ).toBeInTheDocument();
    expect(screen.getByText('Preferred time is required.')).toBeInTheDocument();
    expect(
      screen.getByText('Service address must be at least 5 characters.')
    ).toBeInTheDocument();

    // Fill valid inputs and submit
    await user.type(
      screen.getByLabelText(/service description/i),
      'Kitchen sink drain is leaking continuously.'
    );
    await user.type(screen.getByLabelText(/preferred date \/ time/i), 'Tomorrow 10:00 AM');
    await user.type(
      screen.getByLabelText(/private service address/i),
      'House 42, Street 8, DHA Phase 5'
    );
    await user.click(screen.getByRole('button', { name: 'Submit Request' }));

    await waitFor(() => {
      expect(screen.getByText('Service Request Submitted')).toBeInTheDocument();
    });
  });

  it('CustomerRequestsPage requires ConfirmModal before cancelling a request', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/requests');

    const patchSpy = vi.fn();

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
              items: [makeRequest()],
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

      if (url.endsWith('/requests/req-1/status') && init?.method === 'PATCH') {
        patchSpy(init.body);
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Service request status updated.',
            data: { request: makeRequest({ status: 'CANCELLED' }) },
          })
        );
      }

      return Promise.resolve(jsonResponse({ success: true, message: 'OK', data: {} }));
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Pending')).toBeInTheDocument();
    });
    expect(screen.getByText(/House 42, Street 8, DHA Phase 5/i)).toBeInTheDocument();

    // Clicking Cancel Request opens ConfirmModal without calling PATCH yet
    await user.click(screen.getByRole('button', { name: 'Cancel Request' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Cancel Service Request?')).toBeInTheDocument();
    expect(patchSpy).not.toHaveBeenCalled();

    // Confirm cancellation -> PATCH fires and badge updates to Cancelled
    await user.click(screen.getByRole('button', { name: 'Yes, Cancel Request' }));

    await waitFor(() => {
      expect(patchSpy).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Cancelled')).toBeInTheDocument();
    });
  });

  it('ProviderRequestsPage gates Decline behind ConfirmModal and supports Accept -> Mark Completed', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/provider/requests');

    const patchSpy = vi.fn();

    vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = typeof input === 'string' ? input : input.toString();

      if (url.endsWith('/auth/me')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Authenticated user retrieved.',
            data: { user: sampleProviderUser },
          })
        );
      }

      if (url.endsWith('/requests/mine')) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Requests retrieved.',
            data: {
              items: [makeRequest()],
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

      if (url.endsWith('/requests/req-1/status') && init?.method === 'PATCH') {
        const parsed = JSON.parse(String(init.body)) as { status: string };
        patchSpy(parsed.status);
        return Promise.resolve(
          jsonResponse({
            success: true,
            message: 'Service request status updated.',
            data: { request: makeRequest({ status: parsed.status }) },
          })
        );
      }

      return Promise.resolve(jsonResponse({ success: true, message: 'OK', data: {} }));
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Alice Customer')).toBeInTheDocument();
    });

    // Clicking Decline opens ConfirmModal and does not fire PATCH until confirmed
    await user.click(screen.getByRole('button', { name: 'Decline' }));
    expect(screen.getByText('Decline Service Request?')).toBeInTheDocument();
    expect(patchSpy).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Accept -> Accepted -> Mark Completed -> Completed
    await user.click(screen.getByRole('button', { name: 'Accept Request' }));
    await waitFor(() => {
      expect(screen.getByText('Accepted')).toBeInTheDocument();
      expect(screen.getByText('Service request accepted.')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Mark Completed' }));
    await waitFor(() => {
      expect(screen.getByText('Completed')).toBeInTheDocument();
      expect(screen.getByText('Service request marked as completed.')).toBeInTheDocument();
    });
    expect(patchSpy).toHaveBeenNthCalledWith(1, 'ACCEPTED');
    expect(patchSpy).toHaveBeenNthCalledWith(2, 'COMPLETED');
  });

  it('RequestStatusStepper renders lifecycle progress for PENDING, ACCEPTED, COMPLETED, and CANCELLED', () => {
    const { rerender } = render(<RequestStatusStepper status="PENDING" />);
    expect(screen.getByText('1. Requested')).toBeInTheDocument();
    expect(screen.getByText('2. Accepted')).toBeInTheDocument();
    expect(screen.getByText('3. Completed')).toBeInTheDocument();
    expect(
      screen.queryByText(/Closed: Request cancelled before completion/i)
    ).not.toBeInTheDocument();

    rerender(<RequestStatusStepper status="ACCEPTED" />);
    expect(screen.getByText('2. Accepted')).toBeInTheDocument();

    rerender(<RequestStatusStepper status="COMPLETED" />);
    expect(screen.getByText('3. Completed')).toBeInTheDocument();

    rerender(<RequestStatusStepper status="CANCELLED" />);
    expect(
      screen.getByText('Closed: Request cancelled before completion')
    ).toBeInTheDocument();
  });

  it('RequestTimeline renders animated 01/02/03 progress rail, live pulse nodes, and terminal exception pills', () => {
    const { rerender } = render(<RequestTimeline status="PENDING" />);
    expect(screen.getByText('01 REQUESTED')).toBeInTheDocument();
    expect(screen.getByText('02 ACCEPTED')).toBeInTheDocument();
    expect(screen.getByText('03 COMPLETED')).toBeInTheDocument();
    expect(screen.getByTestId('timeline-pulse-pending')).toBeInTheDocument();
    expect(screen.getByTestId('timeline-fill-bar')).toHaveAttribute('style');

    rerender(<RequestTimeline status="ACCEPTED" />);
    expect(screen.queryByTestId('timeline-pulse-pending')).not.toBeInTheDocument();
    expect(screen.getByTestId('timeline-pulse-accepted')).toBeInTheDocument();

    rerender(<RequestTimeline status="COMPLETED" />);
    expect(screen.queryByTestId('timeline-pulse-accepted')).not.toBeInTheDocument();

    rerender(<RequestTimeline status="DECLINED" />);
    expect(screen.getByText('Closed · Declined by Provider')).toBeInTheDocument();

    rerender(<RequestTimeline status="CANCELLED" />);
    expect(screen.getByText('Closed · Request Cancelled')).toBeInTheDocument();
  });
});
