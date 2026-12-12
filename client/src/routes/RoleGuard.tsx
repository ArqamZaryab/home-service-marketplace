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
      <PageContainer className="py-12">
        <Card className="mx-auto max-w-xl p-6 sm:p-8">
          <Alert variant="error" title="Access Denied">
            You do not have permission to view this page with your current account role.
          </Alert>
          <div className="mt-5">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#FFFFFF] underline underline-offset-4 hover:text-[#D8D8D8]"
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
