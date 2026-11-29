import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Input } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { ApiClientError } from '../../../services/httpClient';
import type { RegisterRole } from '../../../types/auth.types';
import { AuthFormCard } from '../components/AuthFormCard';
import { RoleSelector } from '../components/RoleSelector';

interface RegisterFieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  role?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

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

      const targetPath = registeredUser.role === 'PROVIDER' ? '/provider' : '/dashboard';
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
    <AuthFormCard
      activeTab="register"
      title="Create Account"
      subtitle="Join as a Customer or Service Provider."
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#047857] underline-offset-2 hover:text-[#064E3B] hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <Alert variant="error" title="Registration Failed">
            {serverError}
          </Alert>
        )}

        <RoleSelector value={role} onChange={setRole} disabled={isSubmitting} />
        {fieldErrors.role && (
          <p role="alert" className="text-xs font-medium text-red-700">
            {fieldErrors.role}
          </p>
        )}

        <Input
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

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Create Account
        </Button>
      </form>
    </AuthFormCard>
  );
}
