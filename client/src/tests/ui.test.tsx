import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Alert, Button, ConfirmModal, Input, StatusBadge } from '../components/ui';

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
});
