import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '../../src/utils/password';

describe('Password Hashing Utilities', () => {
  it('hashes password securely and never stores plain text', async () => {
    const plain = 'SecurePass123!';
    const hash1 = await hashPassword(plain);
    const hash2 = await hashPassword(plain);

    expect(hash1).not.toBe(plain);
    expect(hash1).toMatch(/^\$2[aby]\$/);
    expect(hash1).not.toBe(hash2);
  });

  it('verifies matching password and rejects mismatched password', async () => {
    const hash = await hashPassword('MySecretPass8');

    expect(await verifyPassword('MySecretPass8', hash)).toBe(true);
    expect(await verifyPassword('WrongPassword8', hash)).toBe(false);
  });
});
