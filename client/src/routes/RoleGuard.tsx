import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../components/layout';
import { Alert, Card } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types/auth.types';

export interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <PageContainer className="py-10">
        <Card className="mx-auto max-w-xl">
          <Alert variant="error" title="Access Denied">
            You do not have permission to view this page with your current account role.
          </Alert>
          <div className="mt-4">
            <Link
              to="/"
              className="text-sm font-semibold text-[#047857] underline-offset-2 hover:text-[#064E3B] hover:underline"
            >
              Return to Home
            </Link>
          </div>
        </Card>
      </PageContainer>
    );
  }

  return <>{children}</>;
}
