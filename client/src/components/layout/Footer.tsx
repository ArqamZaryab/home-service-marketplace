import { useAuth } from '../../context/AuthContext';
import { PageContainer } from './PageContainer';

export function Footer() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return null;
  }

  return (
    <footer className="border-t border-slate-200 bg-white py-6 text-sm text-slate-600">
      <PageContainer className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <p>Home Service Marketplace — Local Provider Discovery &amp; Coordination</p>
        <p className="text-xs text-slate-500">
          Verified Local Specialists &bull; Private Coordination
        </p>
      </PageContainer>
    </footer>
  );
}
