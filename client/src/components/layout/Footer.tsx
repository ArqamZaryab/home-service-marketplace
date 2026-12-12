import { Wrench } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PageContainer } from './PageContainer';

export function Footer() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return null;
  }

  return (
    <footer className="border-t border-[#434343]/45 bg-[#040508] py-6 text-sm text-[#D8D8D8]">
      <PageContainer className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
        <div className="inline-flex items-center gap-2.5 text-[#FFFFFF]">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-[7px] border border-white/15 bg-[#141414] text-[#FFFFFF]">
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="font-display text-sm font-medium tracking-[-0.03em]">
            Home Service Marketplace
          </span>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[-0.04em] text-[#9A9A9A]">
          Verified Local Specialists &bull; Direct Service Coordination
        </p>
      </PageContainer>
    </footer>
  );
}
