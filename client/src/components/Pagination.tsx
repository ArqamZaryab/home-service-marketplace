import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PaginationMeta } from '../types/pagination.types';

export interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  className?: string;
}

function getVisiblePageNumbers(currentPage: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: Array<number | 'ellipsis'> = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    pages.push('ellipsis');
  }

  for (let p = windowStart; p <= windowEnd; p += 1) {
    pages.push(p);
  }

  if (windowEnd < totalPages - 1) {
    pages.push('ellipsis');
  }

  pages.push(totalPages);
  return pages;
}

export function Pagination({
  pagination,
  onPageChange,
  isLoading = false,
  className = '',
}: PaginationProps) {
  const { page, limit, total, totalPages, hasNextPage, hasPrevPage } = pagination;

  if (totalPages <= 1) {
    return null;
  }

  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  const pageNumbers = getVisiblePageNumbers(page, totalPages);

  return (
    <div
      className={`flex flex-col items-center justify-between gap-3 rounded-[7px] border border-[#434343]/50 bg-[#141414] px-4 py-3 sm:flex-row ${className}`.trim()}
    >
      <p className="font-mono text-xs uppercase tracking-[-0.04em] text-[#9A9A9A]">
        Showing <span className="font-semibold text-[#FFFFFF]">{start}</span>&ndash;
        <span className="font-semibold text-[#FFFFFF]">{end}</span> of{' '}
        <span className="font-semibold text-[#FFFFFF]">{total}</span>
      </p>

      <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={!hasPrevPage || isLoading}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#434343]/70 bg-[#0C0C0C] px-3.5 py-2 font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#FFFFFF] transition-colors hover:border-white/35 hover:bg-[#1A1A1A] disabled:cursor-not-allowed disabled:border-[#434343]/30 disabled:text-[#555555]"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Previous</span>
        </button>

        {pageNumbers.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="px-2 font-mono text-xs text-[#9A9A9A]"
            >
              &hellip;
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              aria-current={entry === page ? 'page' : undefined}
              disabled={isLoading}
              onClick={() => onPageChange(entry)}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3 py-2 font-mono text-xs font-medium transition-colors disabled:cursor-not-allowed ${
                entry === page
                  ? 'bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5]'
                  : 'border border-[#434343]/60 bg-[#0C0C0C] text-[#D8D8D8] hover:border-white/35 hover:bg-[#1A1A1A] hover:text-[#FFFFFF]'
              }`}
            >
              {entry}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={!hasNextPage || isLoading}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#434343]/70 bg-[#0C0C0C] px-3.5 py-2 font-mono text-xs font-medium uppercase tracking-[-0.04em] text-[#FFFFFF] transition-colors hover:border-white/35 hover:bg-[#1A1A1A] disabled:cursor-not-allowed disabled:border-[#434343]/30 disabled:text-[#555555]"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
