import { z } from 'zod';

const optionalPhoneSchema = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined))
  .refine((value) => value === undefined || value.length >= 7, {
    message: 'Phone number must be at least 7 characters.',
  })
  .refine((value) => value === undefined || value.length <= 30, {
    message: 'Phone number must be 30 characters or fewer.',
  });

export const registerSchema = z
  .object({
    name: z
      .string({ required_error: 'Full name is required.' })
      .trim()
      .min(2, 'Full name must be at least 2 characters.')
      .max(100, 'Full name must be 100 characters or fewer.'),
    email: z
      .string({ required_error: 'Email address is required.' })
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address.'),
    phone: optionalPhoneSchema,
    password: z
      .string({ required_error: 'Password is required.' })
      .min(8, 'Password must be at least 8 characters.')
      .max(100, 'Password must be 100 characters or fewer.'),
    role: z.enum(['CUSTOMER', 'PROVIDER'], {
      errorMap: () => ({
        message: 'Role must be either CUSTOMER or PROVIDER.',
      }),
    }),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z
      .string({ required_error: 'Email address is required.' })
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address.'),
    password: z
      .string({ required_error: 'Password is required.' })
      .min(1, 'Password is required.'),
  })
  .strict();

export const forgotPasswordSchema = z
  .object({
    email: z
      .string({ required_error: 'Email address is required.' })
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address.'),
  })
  .strict();

export const resetPasswordSchema = z
  .object({
    token: z
      .string({ required_error: 'Reset token is required.' })
      .trim()
      .min(1, 'Reset token is required.'),
    newPassword: z
      .string({ required_error: 'New password is required.' })
      .min(8, 'Password must be at least 8 characters.')
      .max(100, 'Password must be 100 characters or fewer.'),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
