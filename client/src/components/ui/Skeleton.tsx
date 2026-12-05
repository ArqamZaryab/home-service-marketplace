export interface SkeletonProps {
  className?: string;
}

/**
 * Accessible shimmer skeleton placeholder respecting prefers-reduced-motion.
 */
export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-shimmer rounded-md bg-[#D5DFEC]/65 ${className}`.trim()}
    />
  );
}

export function ProviderCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="surface-elevated flex h-full flex-col justify-between rounded-2xl p-5"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <Skeleton className="h-4 w-28" />
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-5/6" />
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-[#E5E3DC] pt-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>
    </div>
  );
}

export function RequestCardSkeleton() {
  return (
    <div aria-hidden="true" className="surface-elevated rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-3.5 w-28" />
        </div>
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <div className="mt-4 space-y-2">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-3/4" />
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E3DC] pt-4">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ columns = 5 }: { columns?: number }) {
  return (
    <tr aria-hidden="true" className="border-b border-[#E5E3DC]">
      {Array.from({ length: columns }).map((_, index) => (
        <td key={index} className="px-4 py-3.5">
          <Skeleton className={index === 0 ? 'h-4 w-32' : 'h-4 w-20'} />
        </td>
      ))}
    </tr>
  );
}
