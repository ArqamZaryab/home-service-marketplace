import type { AccountStatus, UserRole } from '@prisma/client';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  accountStatus: AccountStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResponse {
  user: PublicUser;
  token: string;
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  accountStatus: AccountStatus;
}
