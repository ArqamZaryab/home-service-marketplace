import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Briefcase } from 'lucide-react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { PageTransition } from '../components/layout';
import {
  Alert,
  Avatar,
  Button,
  ConfirmModal,
  CustomCursor,
  EditorialImage,
  EmptyState,
  HoldToConfirmButton,
  Input,
  StatusBadge,
  ToastProvider,
  useToast,
} from '../components/ui';
import { AuthLayout } from '../features/auth/components/AuthLayout';
import { getCategoryMedia } from '../lib/categoryMedia';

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

  it('HoldToConfirmButton cancels early pointer releases, confirms at 900ms, and supports keyboard/programmatic clicks', async () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn();

    try {
      const { rerender } = render(
        <HoldToConfirmButton
          type="submit"
          label="Hold to Confirm Request"
          completedLabel="Request Sent"
          ariaLabel="Submit Request"
          onConfirm={onConfirm}
        />
      );

      const button = screen.getByRole('button', { name: 'Submit Request' });
      expect(button).toHaveAttribute('type', 'submit');
      expect(button).toHaveTextContent('Hold to Confirm Request');

      // Early pointer release or pointer leave (< 900ms) aborts confirmation
      fireEvent.pointerDown(button, { button: 0, pointerType: 'mouse' });
      act(() => {
        vi.advanceTimersByTime(450);
      });
      fireEvent.pointerUp(button);
      act(() => {
        vi.advanceTimersByTime(600);
      });
      expect(onConfirm).not.toHaveBeenCalled();

      fireEvent.pointerDown(button, { button: 0, pointerType: 'mouse' });
      act(() => {
        vi.advanceTimersByTime(450);
      });
      fireEvent.pointerLeave(button);
      act(() => {
        vi.advanceTimersByTime(600);
      });
      expect(onConfirm).not.toHaveBeenCalled();

      // Holding for full 900ms fires onConfirm once and morphs label to Request Sent
      fireEvent.pointerDown(button, { button: 0, pointerType: 'mouse' });
      act(() => {
        vi.advanceTimersByTime(900);
      });
      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(button).toHaveTextContent('Request Sent');

      // Loading state locks repeat clicks cleanly and resets back to idle when loading ends
      rerender(
        <HoldToConfirmButton
          type="submit"
          label="Hold to Confirm Request"
          completedLabel="Request Sent"
          ariaLabel="Submit Request"
          isLoading
          onConfirm={onConfirm}
        />
      );
      expect(button).toBeDisabled();
      fireEvent.click(button);
      expect(onConfirm).toHaveBeenCalledTimes(1);

      // Transition loading -> false resets button so validation + programmatic click can run again
      rerender(
        <HoldToConfirmButton
          type="submit"
          label="Hold to Confirm Request"
          completedLabel="Request Sent"
          ariaLabel="Submit Request"
          isLoading={false}
          onBeforeHold={() => false}
          onConfirm={onConfirm}
        />
      );
      expect(button).toHaveTextContent('Hold to Confirm Request');
      fireEvent.click(button);
      expect(onConfirm).toHaveBeenCalledTimes(1);

      rerender(
        <HoldToConfirmButton
          type="submit"
          label="Hold to Confirm Request"
          completedLabel="Request Sent"
          ariaLabel="Submit Request"
          isLoading={false}
          onBeforeHold={() => true}
          onConfirm={onConfirm}
        />
      );
      act(() => {
        button.click();
      });
      expect(onConfirm).toHaveBeenCalledTimes(2);
      expect(button).toHaveTextContent('Request Sent');
    } finally {
      vi.useRealTimers();
    }
  });

  it('CustomCursor stays hidden on coarse/reduced-motion devices and tracks interactive hovers on fine pointers', () => {
    const originalMatchMedia = window.matchMedia;
    const getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    try {
      // Hidden by default in jsdom / coarse pointer
      render(<CustomCursor />);
      expect(screen.queryByTestId('custom-cursor')).not.toBeInTheDocument();

      // Enable fine pointer + motion
      window.matchMedia = (query: string) => ({
        matches: query === '(pointer: fine)',
        media: query,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      });

      const { unmount } = render(
        <div>
          <CustomCursor />
          <button type="button">Hover Me</button>
          <input aria-label="Search Field" type="text" />
          <p>Plain Text</p>
        </div>
      );

      expect(screen.getByTestId('custom-cursor')).toBeInTheDocument();
      expect(screen.getByTestId('custom-cursor-trail')).toBeInTheDocument();
      expect(screen.queryByTestId('custom-cursor-ring')).not.toBeInTheDocument();
      const dot = screen.getByTestId('custom-cursor-dot');
      expect(dot).toHaveAttribute('data-interactive', 'false');
      expect(dot).toHaveAttribute('data-cursor-mode', 'default');

      fireEvent.pointerMove(screen.getByRole('button', { name: 'Hover Me' }), {
        clientX: 120,
        clientY: 200,
      });
      expect(dot).toHaveAttribute('data-interactive', 'true');
      expect(dot).toHaveAttribute('data-cursor-mode', 'interactive');

      fireEvent.pointerMove(screen.getByLabelText('Search Field'), {
        clientX: 90,
        clientY: 140,
      });
      expect(dot).toHaveAttribute('data-interactive', 'false');
      expect(dot).toHaveAttribute('data-cursor-mode', 'text');

      fireEvent.pointerMove(screen.getByText('Plain Text'), {
        clientX: 40,
        clientY: 50,
      });
      expect(dot).toHaveAttribute('data-interactive', 'false');
      expect(dot).toHaveAttribute('data-cursor-mode', 'default');
      unmount();

      // Disabled when prefers-reduced-motion: reduce is active
      window.matchMedia = (query: string) => ({
        matches: query === '(pointer: fine)' || query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      });

      render(<CustomCursor />);
      expect(screen.queryByTestId('custom-cursor')).not.toBeInTheDocument();
    } finally {
      getContextSpy.mockRestore();
      window.matchMedia = originalMatchMedia;
    }
  });

  it('PageTransition renders route views cleanly inside MemoryRouter', () => {
    render(
      <MemoryRouter initialEntries={['/demo']}>
        <PageTransition>
          <Routes>
            <Route path="/demo" element={<div>Route Transition Ready</div>} />
          </Routes>
        </PageTransition>
      </MemoryRouter>
    );

    expect(screen.getByText('Route Transition Ready')).toBeInTheDocument();
  });

  it('getCategoryMedia, EditorialImage, and split-screen AuthLayout with CraftsmanReveal render desktop lens and touch fallback cleanly', () => {
    const plumbing = getCategoryMedia('plumbing');
    expect(plumbing.imageSrc).toBe('/images/trade-plumbing.jpg');
    expect(getCategoryMedia('unknown-craft').imageSrc).toBe('/images/hero-craft.jpg');

    const { unmount } = render(
      <MemoryRouter>
        <AuthLayout title="Welcome back" subtitle="Sign in to book specialists.">
          <div>Form Slot</div>
        </AuthLayout>
        <EditorialImage src={plumbing.imageSrc} alt={plumbing.alt} />
      </MemoryRouter>
    );

    expect(screen.getByTestId('auth-stage-card')).toBeInTheDocument();
    const revealStage = screen.getByTestId('craftsman-reveal');
    expect(revealStage).toBeInTheDocument();
    expect(revealStage.querySelector('img[src="/images/craftsman-statue.png"]')).toBeInTheDocument();
    expect(revealStage.querySelector('img[src="/images/craftsman-real.png"]')).toBeInTheDocument();
    expect(screen.getByTestId('craftsman-reveal-lens')).toBeInTheDocument();
    expect(screen.getByText('[ LIVE PRO ]')).toBeInTheDocument();
    expect(screen.getByText(/Craftsmanship\./i)).toBeInTheDocument();
    unmount();

    // Coarse / touch fallback replaces hover lens with STATUE / LIVE toggle pill
    const originalMatchMedia = window.matchMedia;
    try {
      window.matchMedia = (query: string) => ({
        matches: query === '(pointer: coarse)',
        media: query,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      });

      render(
        <MemoryRouter>
          <AuthLayout title="Welcome back" subtitle="Sign in to book specialists.">
            <div>Form Slot</div>
          </AuthLayout>
        </MemoryRouter>
      );

      expect(screen.queryByTestId('craftsman-reveal-lens')).not.toBeInTheDocument();
      const touchToggle = screen.getByTestId('craftsman-touch-toggle');
      expect(touchToggle).toHaveAttribute('aria-pressed', 'false');
      fireEvent.click(touchToggle);
      expect(touchToggle).toHaveAttribute('aria-pressed', 'true');
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
