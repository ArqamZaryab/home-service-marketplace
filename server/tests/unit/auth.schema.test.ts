import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from '../../src/modules/auth/auth.schema';

describe('Auth Zod Validation Schemas', () => {
  it('accepts valid Customer and Provider registration inputs and normalizes email', () => {
    const customer = registerSchema.safeParse({
      name: '  Alice Smith ',
      email: '  Alice@Example.COM ',
      phone: '03001234567',
      password: 'Password123',
      role: 'CUSTOMER',
    });

    expect(customer.success).toBe(true);
    if (customer.success) {
      expect(customer.data.email).toBe('alice@example.com');
      expect(customer.data.name).toBe('Alice Smith');
    }

    const provider = registerSchema.safeParse({
      name: 'Bob Plumber',
      email: 'bob@example.com',
      password: 'Password123',
      role: 'PROVIDER',
    });
    expect(provider.success).toBe(true);
  });

  it('rejects ADMIN self-registration and weak passwords', () => {
    const adminAttempt = registerSchema.safeParse({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Password123',
      role: 'ADMIN',
    });
    expect(adminAttempt.success).toBe(false);

    const shortPassword = registerSchema.safeParse({
      name: 'Alice Smith',
      email: 'alice@example.com',
      password: 'short',
      role: 'CUSTOMER',
    });
    expect(shortPassword.success).toBe(false);
  });

  it('validates login input requirements', () => {
    expect(
      loginSchema.safeParse({ email: 'bad-email', password: 'secret' }).success
    ).toBe(false);
    expect(
      loginSchema.safeParse({ email: 'user@example.com', password: '' }).success
    ).toBe(false);
    expect(
      loginSchema.safeParse({ email: 'USER@Example.com', password: 'Password123' }).success
    ).toBe(true);
  });
});
