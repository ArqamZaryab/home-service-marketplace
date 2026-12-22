import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Input } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { ApiClientError } from '../../../services/httpClient';
import type { RegisterRole } from '../../../types/auth.types';
import { AuthLayout } from '../components/AuthLayout';
import { RoleSelector } from '../components/RoleSelector';

interface RegisterFieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  role?: string;
}

interface RedirectLocationState {
  from?: {
    pathname?: string;
    search?: string;
  };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getSafeRedirectTarget(
  from?: RedirectLocationState['from']
): string | null {
  const pathname = from?.pathname;
  if (
    !pathname ||
    !pathname.startsWith('/') ||
    pathname.startsWith('//') ||
    ['/', '/login', '/register', '/forgot-password', '/reset-password'].includes(pathname)
  ) {
    return null;
  }

  return `${pathname}${from?.search ?? ''}`;
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as RedirectLocationState | null;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<RegisterRole>('CUSTOMER');
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): RegisterFieldErrors => {
    const errors: RegisterFieldErrors = {};

    if (name.trim().length < 2) {
      errors.name = 'Full name must be at least 2 characters.';
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    const trimmedPhone = phone.trim();
    if (trimmedPhone.length > 0 && trimmedPhone.length < 7) {
      errors.phone = 'Phone number must be at least 7 characters.';
    }

    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }

    if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.';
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
      const registeredUser = await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
        role,
      });

      const safeRedirect = getSafeRedirectTarget(locationState?.from);
      const targetPath =
        registeredUser.role === 'PROVIDER'
          ? '/provider'
          : safeRedirect ?? '/dashboard';
      navigate(targetPath, { replace: true });
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        if (error.errors && error.errors.length > 0) {
          const nextErrors: RegisterFieldErrors = {};
          for (const item of error.errors) {
            if (
              item.field === 'name' ||
              item.field === 'email' ||
              item.field === 'phone' ||
              item.field === 'password' ||
              item.field === 'role'
            ) {
              nextErrors[item.field] = item.message;
            }
          }
          setFieldErrors(nextErrors);
        }
        setServerError(error.message);
      } else {
        setServerError('Unable to create your account right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      activeTab="register"
      title="Create your account"
      subtitle="Book reliable help for your home or offer your trade locally."
      linkState={locationState ?? undefined}
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            state={locationState ?? undefined}
            className="font-semibold text-[#E8EE26] underline underline-offset-4 transition-colors hover:text-[#F4F1EA]"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <Alert surface="dark" variant="error" title="Registration Failed">
            {serverError}
          </Alert>
        )}

        <RoleSelector value={role} onChange={setRole} disabled={isSubmitting} />
        {fieldErrors.role && (
          <p role="alert" className="text-xs font-medium text-[#FCA5A5]">
            {fieldErrors.role}
          </p>
        )}

        <Input
          surface="dark"
          tone="obsidian"
          label="Full Name"
          type="text"
          name="name"
          autoComplete="name"
          placeholder="Jane Doe"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldErrors.name}
          required
          disabled={isSubmitting}
        />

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
          label="Phone Number (Optional)"
          type="tel"
          name="phone"
          autoComplete="tel"
          placeholder="0300-1234567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={fieldErrors.phone}
          disabled={isSubmitting}
        />

        <Input
          surface="dark"
          tone="obsidian"
          label="Password"
          type="password"
          name="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          helperText="Minimum 8 characters."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          required
          disabled={isSubmitting}
        />

        <Input
          surface="dark"
          tone="obsidian"
          label="Confirm Password"
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={fieldErrors.confirmPassword}
          required
          disabled={isSubmitting}
        />

        <Button type="submit" variant="volt" className="w-full" isLoading={isSubmitting}>
          Create Account
        </Button>
      </form>
    </AuthLayout>
  );
}
