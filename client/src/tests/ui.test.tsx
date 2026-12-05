import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Briefcase } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import {
  Alert,
  Avatar,
  Button,
  ConfirmModal,
  EmptyState,
  Input,
  StatusBadge,
  ToastProvider,
  useToast,
} from '../components/ui';

describe('Shared UI Primitives (M0)', () => {
  it('Button handles clicks and disabled loading state', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(<Button onClick={onClick}>Submit</Button>);
    await user.click(screen.getByRole('button', { name: /submit/i }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={onClick} isLoading>
        Submit
      </Button>
    );
    expect(screen.getByRole('button', { name: /submit/i })).toBeDisabled();
  });

  it('Input associates label and accessible error message', () => {
    render(<Input label="Email Address" error="Valid email is required." required />);

    const input = screen.getByLabelText(/email address/i);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Valid email is required.');
  });

  it('Alert renders title and message with semantic role', () => {
    render(
      <Alert variant="error" title="Request Failed">
        Unable to reach the server.
      </Alert>
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Request Failed');
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to reach the server.');
  });

  it('StatusBadge renders explicit non-color text labels for all statuses', () => {
    render(
      <div>
        <StatusBadge status="PENDING" />
        <StatusBadge status="ACCEPTED" />
        <StatusBadge status="DECLINED" />
        <StatusBadge status="COMPLETED" />
        <StatusBadge status="CANCELLED" />
      </div>
    );

    expect(screen.getByText('Pending')).toBeInTheDocument();
    expect(screen.getByText('Accepted')).toBeInTheDocument();
    expect(screen.getByText('Declined')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
  });

  it('ConfirmModal invokes cancel and confirm callbacks appropriately', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <ConfirmModal
        isOpen
        title="Cancel Service Request?"
        description="This action cannot be undone."
        confirmLabel="Yes, Cancel"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Yes, Cancel' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('StatusBadge renders availability and moderation statuses alongside request statuses', () => {
    render(
      <div>
        <StatusBadge status="AVAILABLE" />
        <StatusBadge status="BUSY" />
        <StatusBadge status="UNAVAILABLE" />
        <StatusBadge status="Active" />
        <StatusBadge status="Inactive" />
      </div>
    );

    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText('Busy')).toBeInTheDocument();
    expect(screen.getByText('Unavailable')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();
  });

  it('Avatar renders 1-2 letter initials cleanly with aria-hidden', () => {
    const { container } = render(
      <div>
        <Avatar name="Alice Customer" size="sm" />
        <Avatar name="Bob" size="md" variant="slate" />
        <Avatar name="   " size="lg" />
      </div>
    );

    const avatars = container.querySelectorAll('span[aria-hidden="true"]');
    expect(avatars).toHaveLength(3);
    expect(avatars[0]).toHaveTextContent('AC');
    expect(avatars[1]).toHaveTextContent('B');
    expect(avatars[2]).toHaveTextContent('?');
  });

  it('EmptyState renders title, description, and optional CTA action', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();

    render(
      <EmptyState
        icon={<Briefcase className="h-6 w-6" />}
        title="No matching providers found"
        description="Try widening your service area or clearing category filters."
        action={<Button onClick={onReset}>Reset Filters</Button>}
      />
    );

    expect(screen.getByRole('heading', { name: 'No matching providers found' })).toBeInTheDocument();
    expect(
      screen.getByText('Try widening your service area or clearing category filters.')
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset Filters' }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('ToastProvider shows accessible toast notifications and supports manual and auto dismiss', async () => {
    function ToastTrigger() {
      const { showToast } = useToast();
      return (
        <Button
          onClick={() =>
            showToast({ type: 'success', message: 'Profile saved successfully.' })
          }
        >
          Notify
        </Button>
      );
    }

    // Manual dismiss
    const user = userEvent.setup();
    const { unmount } = render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Notify' }));
    const statusToast = screen.getByRole('status');
    expect(statusToast).toHaveTextContent('Profile saved successfully.');

    await user.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.queryByText('Profile saved successfully.')).not.toBeInTheDocument();
    unmount();

    // Auto dismiss after 4s
    vi.useFakeTimers();
    try {
      render(
        <ToastProvider>
          <ToastTrigger />
        </ToastProvider>
      );

      fireEvent.click(screen.getByRole('button', { name: 'Notify' }));
      expect(screen.getByText('Profile saved successfully.')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(4000);
      });

      expect(screen.queryByText('Profile saved successfully.')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
