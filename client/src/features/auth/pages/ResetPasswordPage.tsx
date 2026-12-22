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
            className="font-semibold text-[#E8EE26] underline underline-offset-4 transition-colors hover:text-[#F4F1EA]"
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
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#E8EE26] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.06em] text-[#121413] transition-all duration-300 hover:bg-[#DCE31E] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8EE26]"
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
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#E8EE26] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.06em] text-[#121413] transition-all duration-300 hover:bg-[#DCE31E] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8EE26]"
              >
                Sign In with New Password
              </Link>
            </div>
          ) : (
            <>
              <Input
                surface="dark"
                tone="obsidian"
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
                tone="obsidian"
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

              <Button type="submit" variant="volt" className="w-full" isLoading={isSubmitting}>
                Reset Password
              </Button>
            </>
          )}
        </form>
      )}
    </AuthLayout>
  );
}
