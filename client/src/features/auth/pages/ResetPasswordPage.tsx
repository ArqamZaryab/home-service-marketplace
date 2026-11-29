import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Alert, Button, Input } from '../../../components/ui';
import { resetPassword } from '../../../services/auth.api';
import { ApiClientError } from '../../../services/httpClient';
import { AuthFormCard } from '../components/AuthFormCard';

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
    <AuthFormCard
      title="Reset Password"
      subtitle="Enter a new password for your Home Service Marketplace account."
      footer={
        <>
          Need a new link?{' '}
          <Link
            to="/forgot-password"
            className="font-semibold text-[#047857] underline-offset-2 hover:text-[#064E3B] hover:underline"
          >
            Request Password Reset
          </Link>
        </>
      }
    >
      {!token ? (
        <div className="space-y-4">
          <Alert variant="error" title="Invalid Reset Link">
            This password reset link is missing a valid token. Please request a new reset email.
          </Alert>
          <Link
            to="/forgot-password"
            className="inline-flex w-full justify-center rounded-lg bg-[#047857] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#064E3B]"
          >
            Request New Reset Link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError && (
            <Alert variant="error" title="Reset Failed">
              {serverError}
            </Alert>
          )}

          {successMessage ? (
            <div className="space-y-4">
              <Alert variant="success" title="Password Updated">
                {successMessage}
              </Alert>
              <Link
                to="/login"
                className="inline-flex w-full justify-center rounded-lg bg-[#047857] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#064E3B]"
              >
                Sign In with New Password
              </Link>
            </div>
          ) : (
            <>
              <Input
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

              <Button type="submit" className="w-full" isLoading={isSubmitting}>
                Reset Password
              </Button>
            </>
          )}
        </form>
      )}
    </AuthFormCard>
  );
}
