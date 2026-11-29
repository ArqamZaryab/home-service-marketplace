import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Input } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { ApiClientError } from '../../../services/httpClient';
import { AuthFormCard } from '../components/AuthFormCard';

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
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

      const fromLocation = (location.state as RedirectLocationState | null)?.from;
      const defaultPath =
        signedInUser.role === 'ADMIN'
          ? '/admin'
          : signedInUser.role === 'PROVIDER'
            ? '/provider'
            : '/dashboard';
      const canReturnToFrom =
        fromLocation?.pathname &&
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
    <AuthFormCard
      activeTab="login"
      title="Sign In"
      subtitle="Enter your email and password to access your Home Service Marketplace account."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#047857] underline-offset-2 hover:text-[#064E3B] hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <Alert variant="error" title="Sign In Failed">
            {serverError}
          </Alert>
        )}

        <Input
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
            className="text-sm font-semibold text-[#047857] underline-offset-2 hover:text-[#064E3B] hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Sign In
        </Button>
      </form>
    </AuthFormCard>
  );
}
