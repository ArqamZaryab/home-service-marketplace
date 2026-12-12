import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Alert, Button, Input } from '../../../components/ui';
import { resetPassword } from '../../../services/auth.api';
import { ApiClientError } from '../../../services/httpClient';
import { AuthLayout } from '../components/AuthLayout';

interface ResetFieldErrors {
  newPassword?: string;
  confirmPassword?: string;
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ResetFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): ResetFieldErrors => {
    const errors: ResetFieldErrors = {};

    if (newPassword.length < 8) {
      errors.newPassword = 'Password must be at least 8 characters.';
    }

    if (confirmPassword !== newPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    return errors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await resetPassword({
        token,
        newPassword,
      });
      setSuccessMessage(response.message);
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        if (error.errors && error.errors.length > 0) {
          const nextErrors: ResetFieldErrors = {};
          for (const item of error.errors) {
            if (item.field === 'newPassword') {
              nextErrors.newPassword = item.message;
            }
          }
          setFieldErrors(nextErrors);
        }
        setServerError(error.message);
      } else {
        setServerError('Unable to reset password right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle="Create a strong password to secure your account."
      footer={
        <>
          Need a new link?{' '}
          <Link
            to="/forgot-password"
            className="font-semibold text-[#FFFFFF] underline underline-offset-4 transition-colors hover:text-[#D8D8D8]"
          >
            Request Password Reset
          </Link>
        </>
      }
    >
      {!token ? (
        <div className="space-y-4">
          <Alert surface="dark" variant="error" title="Invalid Reset Link">
            This password reset link is missing a valid token. Please request a new reset email.
          </Alert>
          <Link
            to="/forgot-password"
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#000000] transition-colors duration-300 hover:bg-[#E5E5E5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF]"
          >
            Request New Reset Link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError && (
            <Alert surface="dark" variant="error" title="Reset Failed">
              {serverError}
            </Alert>
          )}

          {successMessage ? (
            <div className="space-y-4">
              <Alert surface="dark" variant="success" title="Password Updated">
                {successMessage}
              </Alert>
              <Link
                to="/login"
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#000000] transition-colors duration-300 hover:bg-[#E5E5E5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF]"
              >
                Sign In with New Password
              </Link>
            </div>
          ) : (
            <>
              <Input
                surface="dark"
                label="New Password"
                type="password"
                name="newPassword"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                helperText="Minimum 8 characters."
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                error={fieldErrors.newPassword}
                required
                disabled={isSubmitting}
              />

              <Input
                surface="dark"
                label="Confirm New Password"
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={fieldErrors.confirmPassword}
                required
                disabled={isSubmitting}
              />

              <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>
                Reset Password
              </Button>
            </>
          )}
        </form>
      )}
    </AuthLayout>
  );
}
