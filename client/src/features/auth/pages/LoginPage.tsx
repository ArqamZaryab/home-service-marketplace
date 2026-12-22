import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Input } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { ApiClientError } from '../../../services/httpClient';
import { AuthLayout } from '../components/AuthLayout';

interface LoginFieldErrors {
  email?: string;
  password?: string;
}

interface RedirectLocationState {
  from?: {
    pathname?: string;
    search?: string;
  };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const { login, sessionExpiredMessage, clearSessionExpiredMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const locationState = location.state as RedirectLocationState | null;

  useEffect(() => {
    return () => {
      // Only clear on genuine route navigation away from login so StrictMode double-mount preserves the banner.
      const nextPath = window.location.pathname;
      if (nextPath !== '/login' && nextPath !== '/') {
        clearSessionExpiredMessage();
      }
    };
  }, [clearSessionExpiredMessage]);

  const validateForm = (): LoginFieldErrors => {
    const errors: LoginFieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    }

    return errors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const signedInUser = await login({
        email: email.trim(),
        password,
      });

      clearSessionExpiredMessage();

      const fromLocation = locationState?.from;
      const defaultPath =
        signedInUser.role === 'ADMIN'
          ? '/admin'
          : signedInUser.role === 'PROVIDER'
            ? '/provider'
            : '/dashboard';
      const canReturnToFrom =
        fromLocation?.pathname &&
        fromLocation.pathname.startsWith('/') &&
        !fromLocation.pathname.startsWith('//') &&
        !['/', '/login', '/register', '/forgot-password', '/reset-password'].includes(
          fromLocation.pathname
        );
      const targetPath = canReturnToFrom
        ? `${fromLocation.pathname}${fromLocation.search ?? ''}`
        : defaultPath;

      navigate(targetPath, { replace: true });
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        if (error.errors && error.errors.length > 0) {
          const nextErrors: LoginFieldErrors = {};
          for (const item of error.errors) {
            if (item.field === 'email' || item.field === 'password') {
              nextErrors[item.field] = item.message;
            }
          }
          setFieldErrors(nextErrors);
        }
        setServerError(error.message);
      } else {
        setServerError('Unable to sign in right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      activeTab="login"
      title="Welcome back"
      subtitle="Sign in to book trusted local specialists or track your requests."
      linkState={locationState ?? undefined}
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            state={locationState ?? undefined}
            className="font-semibold text-[#E8EE26] underline underline-offset-4 transition-colors hover:text-[#F4F1EA]"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {sessionExpiredMessage && !serverError && (
          <Alert surface="dark" variant="warning" title="Session Expired">
            {sessionExpiredMessage}
          </Alert>
        )}

        {serverError && (
          <Alert surface="dark" variant="error" title="Sign In Failed">
            {serverError}
          </Alert>
        )}

        <Input
          surface="dark"
          tone="obsidian"
          label="Email Address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
          required
          disabled={isSubmitting}
        />

        <Input
          surface="dark"
          tone="obsidian"
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          required
          disabled={isSubmitting}
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="inline-flex min-h-[44px] items-center font-mono text-xs uppercase tracking-[-0.04em] text-[#D6D2CA]/80 underline-offset-4 transition-colors hover:text-[#E8EE26] hover:underline sm:min-h-0"
          >
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" variant="volt" className="w-full" isLoading={isSubmitting}>
          Sign In
        </Button>
      </form>
    </AuthLayout>
  );
}
