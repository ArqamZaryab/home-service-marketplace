import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Input } from '../../../components/ui';
import { requestPasswordReset } from '../../../services/auth.api';
import { ApiClientError } from '../../../services/httpClient';
import { AuthLayout } from '../components/AuthLayout';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailError('Email address is required.');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    setEmailError(undefined);
    setIsSubmitting(true);

    try {
      const response = await requestPasswordReset({ email: trimmedEmail });
      setSuccessMessage(response.message);
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        if (error.errors && error.errors.length > 0) {
          const emailFieldError = error.errors.find((item) => item.field === 'email');
          if (emailFieldError) {
            setEmailError(emailFieldError.message);
          }
        }
        setServerError(error.message);
      } else {
        setServerError('Unable to process your request right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and we will send you a secure reset link."
      footer={
        <>
          Remembered your password?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#E8EE26] underline underline-offset-4 transition-colors hover:text-[#F4F1EA]"
          >
            Back to Sign In
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <Alert surface="dark" variant="error" title="Request Failed">
            {serverError}
          </Alert>
        )}

        {successMessage && (
          <Alert surface="dark" variant="success" title="Check Your Email">
            {successMessage}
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
          error={emailError}
          required
          disabled={isSubmitting}
        />

        <Button type="submit" variant="volt" className="w-full" isLoading={isSubmitting}>
          Send Reset Link
        </Button>
      </form>
    </AuthLayout>
  );
}
