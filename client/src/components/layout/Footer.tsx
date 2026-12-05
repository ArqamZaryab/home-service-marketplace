import { Wrench } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PageContainer } from './PageContainer';

export function Footer() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return null;
  }

  return (
    <footer className="border-t border-[#E5E3DC] bg-white py-6 text-sm text-[#475569]">
      <PageContainer className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
        <div className="inline-flex items-center gap-2 font-medium text-[#0F172A]">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#0F1E33] text-[#C89B3C] ring-1 ring-[#C89B3C]/40">
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="font-serif-display font-semibold">Home Service Marketplace</span>
        </div>
        <p className="text-xs text-[#475569]">
          Verified Local Specialists &bull; Direct Service Coordination
        </p>
      </PageContainer>
    </footer>
  );
}
