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
      className={`flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E5E3DC] bg-white px-4 py-3 shadow-sm shadow-[rgba(15,30,51,0.03)] sm:flex-row ${className}`.trim()}
    >
      <p className="text-xs font-medium text-[#475569] sm:text-sm">
        Showing <span className="font-semibold text-[#0F172A]">{start}</span>&ndash;
        <span className="font-semibold text-[#0F172A]">{end}</span> of{' '}
        <span className="font-semibold text-[#0F172A]">{total}</span>
      </p>

      <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={!hasPrevPage || isLoading}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#D5DFEC] bg-white px-3 py-2 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D] disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#94A3B8]"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Previous</span>
        </button>

        {pageNumbers.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="px-2 text-sm font-semibold text-[#475569]"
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
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D] disabled:cursor-not-allowed ${
                entry === page
                  ? 'bg-[#1B365D] text-white shadow-sm hover:bg-[#132847]'
                  : 'border border-[#E5E3DC] bg-white text-[#0F172A] hover:border-[#D5DFEC] hover:bg-[#EBF0F6] hover:text-[#0F1E33]'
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
          className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#D5DFEC] bg-white px-3 py-2 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D] disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#94A3B8]"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
