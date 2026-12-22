import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Briefcase } from 'lucide-react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { PageTransition } from '../components/layout';
import {
  ActiveUserIdentityCard,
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
import { getTradeList, getTradeMedia, resolveTradeMedia } from '../config/tradeMedia';
import { AuthLayout } from '../features/auth/components/AuthLayout';
import { TradePortfolioGallery } from '../features/providers/components/TradePortfolioGallery';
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
    expect(screen.getByTestId('craftsman-reveal-layer')).toBeInTheDocument();
    expect(screen.getByTestId('craftsman-contour-canvas')).toBeInTheDocument();
    expect(screen.getByTestId('craftsman-motion-canvas')).toBeInTheDocument();
    expect(screen.queryByTestId('craftsman-reveal-lens')).not.toBeInTheDocument();
    expect(screen.queryByText('[ LIVE PRO ]')).not.toBeInTheDocument();
    expect(screen.getByText(/Craftsmanship\./i)).toBeInTheDocument();
    unmount();

    // Coarse / touch fallback hides desktop contour/motion canvases and shows STATUE / LIVE toggle pill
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

      expect(screen.queryByTestId('craftsman-contour-canvas')).not.toBeInTheDocument();
      expect(screen.queryByTestId('craftsman-motion-canvas')).not.toBeInTheDocument();
      const touchToggle = screen.getByTestId('craftsman-touch-toggle');
      expect(touchToggle).toHaveAttribute('aria-pressed', 'false');
      fireEvent.click(touchToggle);
      expect(touchToggle).toHaveAttribute('aria-pressed', 'true');
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('getTradeMedia and getTradeList map all 7 trades to canonical covers, galleries, and Martian Mono codes', () => {
    const allTrades = getTradeList();
    expect(allTrades).toHaveLength(7);
    expect(allTrades.map((t) => t.code)).toEqual([
      'TRD-01',
      'TRD-02',
      'TRD-03',
      'TRD-04',
      'TRD-05',
      'TRD-06',
      'TRD-07',
    ]);

    const plumber = resolveTradeMedia({ slug: 'plumbing', name: 'Plumbing' });
    expect(plumber.code).toBe('TRD-01');
    expect(plumber.tradeCode).toBe('TRD-01 PLUMBING');
    expect(plumber.accentLabel).toBe('PLUMBING SYSTEMS');
    expect(plumber.cover).toBe('/images/trades/plumber.jpg');
    expect(plumber.gallery.length).toBeGreaterThanOrEqual(3);

    const carpenter = getTradeMedia('Carpenter');
    expect(carpenter.code).toBe('TRD-02');
    expect(carpenter.cover).toBe('/images/trades/carpenter.jpg');

    const electrician = getTradeMedia('Electrical Work');
    expect(electrician.code).toBe('TRD-03');
    expect(electrician.cover).toBe('/images/trades/electrician.jpg');

    const renovation = getTradeMedia('Renovation');
    expect(renovation.code).toBe('TRD-04');
    expect(renovation.cover).toBe('/images/trades/renovation.jpg');

    const hvac = getTradeMedia('HVAC');
    expect(hvac.code).toBe('TRD-05');
    expect(hvac.cover).toBe('/images/trades/hvac.jpg');

    const painting = getTradeMedia('Limewash');
    expect(painting.code).toBe('TRD-06');
    expect(painting.cover).toBe('/images/trades/painting.jpg');

    const cleaning = getTradeMedia('Deep Clean');
    expect(cleaning.code).toBe('TRD-07');
    expect(cleaning.cover).toBe('/images/trades/cleaning.jpg');

    const fallback = getTradeMedia('Unknown Specialty');
    expect(fallback.code).toBe('TRD-00');
    expect(fallback.label).toBe('GENERAL CRAFT');
    expect(fallback.cover).toBe('/images/trades/renovation.jpg');
  });

  it('EditorialLandingSections renders all 7 trades (01/07..07/07), interactive switcher, and 01/04 proof slider', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <AuthLayout title="Welcome back" subtitle="Sign in to book specialists.">
          <div>Form Slot</div>
        </AuthLayout>
      </MemoryRouter>
    );

    expect(screen.getByTestId('landing-marquee')).toBeInTheDocument();
    expect(screen.getByTestId('landing-phase-narrative')).toBeInTheDocument();
    expect(screen.getAllByText('Before the job.').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('On the job.').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('After the job.').length).toBeGreaterThanOrEqual(1);

    // Split sticky trade showcase displays 01/07 and switches cleanly through all 7 trades
    expect(screen.getByTestId('showcase-trade-counter')).toHaveTextContent('01/07');
    expect(screen.getByTestId('showcase-active-image')).toHaveAttribute(
      'src',
      '/images/trades/plumber.jpg'
    );
    await user.click(screen.getByTestId('showcase-trade-hvac'));
    expect(screen.getByTestId('showcase-trade-counter')).toHaveTextContent('05/07');
    const tradeImages = screen.getAllByTestId('showcase-active-image');
    expect(
      tradeImages.some((img) => img.getAttribute('src') === '/images/trades/hvac.jpg')
    ).toBe(true);

    // Single-card proof slider advances 01/04 -> 02/04
    expect(screen.getByTestId('proof-slider-counter')).toHaveTextContent('01/04');
    await user.click(screen.getByRole('button', { name: 'Next homeowner quote' }));
    expect(screen.getByTestId('proof-slider-counter')).toHaveTextContent('02/04');

    // Numbered pillars and trust medallions render
    expect(screen.getByText('Vetted Craftsmanship')).toBeInTheDocument();
    expect(screen.getByText('Transparent Pricing')).toBeInTheDocument();
    expect(screen.getByText('Protected Booking')).toBeInTheDocument();
    expect(screen.getByText('VERIFIED PRO')).toBeInTheDocument();
    expect(screen.getByText('INSURED WORK')).toBeInTheDocument();
    expect(screen.getByText('24/7 SUPPORT')).toBeInTheDocument();
  });

  it('ActiveUserIdentityCard and TradePortfolioGallery render YOU highlights and editable own-profile portfolio', async () => {
    const user = userEvent.setup();
    window.localStorage.clear();

    render(
      <div>
        <ActiveUserIdentityCard
          user={{
            id: 'prov-user-1',
            name: 'Bob Plumber',
            email: 'bob@example.com',
            phone: '0300-1112233',
            role: 'PROVIDER',
            accountStatus: 'ACTIVE',
            createdAt: '2026-11-25T00:00:00.000Z',
            updatedAt: '2026-11-25T00:00:00.000Z',
          }}
          tradeCategory="Plumbing"
        />
        <TradePortfolioGallery
          providerKey="prov-profile-1"
          category={{ slug: 'plumbing', name: 'Plumbing' }}
          isOwnProfile
        />
      </div>
    );

    expect(screen.getByTestId('active-user-identity-card')).toBeInTheDocument();
    expect(screen.getByTestId('active-user-you-pill')).toHaveTextContent('YOU');
    expect(screen.getByText('[ VERIFIED PROVIDER • PLUMBER ]')).toBeInTheDocument();
    expect(screen.getByTestId('trade-portfolio-gallery')).toBeInTheDocument();
    expect(screen.getAllByText('TRD-01 PLUMBING').length).toBeGreaterThanOrEqual(1);

    // Click a gallery thumbnail to open the Obsidian Lightbox and step 01/04 -> 02/04
    await user.click(screen.getByTestId('portfolio-photo-0'));
    expect(screen.getByTestId('portfolio-lightbox')).toBeInTheDocument();
    expect(screen.getByTestId('lightbox-counter')).toHaveTextContent('01/04');
    await user.click(screen.getByRole('button', { name: 'Next photo' }));
    expect(screen.getByTestId('lightbox-counter')).toHaveTextContent('02/04');
    await user.click(screen.getByRole('button', { name: 'Close lightbox' }));
    await waitFor(() => {
      expect(screen.queryByTestId('portfolio-lightbox')).not.toBeInTheDocument();
    });

    // Open inline portfolio manager and add a custom trade photo
    await user.click(screen.getByRole('button', { name: /manage photos/i }));
    await user.type(screen.getByLabelText(/photo caption/i), 'Custom Copper Manifold');
    await user.type(screen.getByLabelText(/image url/i), '/images/trades/plumber-work-1.jpg');
    await user.click(screen.getByRole('button', { name: /add photo url/i }));

    expect(screen.getByText('Portfolio photo added to your showcase.')).toBeInTheDocument();
    expect(screen.getAllByText('Custom Copper Manifold').length).toBeGreaterThanOrEqual(1);
  });
});
