import type { RequestStatus } from '../../../components/ui';
import type { ServiceRequest } from '../../../types/request.types';

export type RequestStatusTabValue = 'ALL' | RequestStatus;

export interface RequestStatusTabsProps {
  selected: RequestStatusTabValue;
  requests: ServiceRequest[];
  onSelect: (nextStatus: RequestStatusTabValue) => void;
}

const STATUS_TABS: Array<{ value: RequestStatusTabValue; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'DECLINED', label: 'Declined' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

/**
 * Scrollable pill filter bar for request statuses across 375px mobile and desktop viewports.
 */
export function RequestStatusTabs({
  selected,
  requests,
  onSelect,
}: RequestStatusTabsProps) {
  const getCount = (value: RequestStatusTabValue) =>
    value === 'ALL'
      ? requests.length
      : requests.filter((req) => req.status === value).length;

  return (
    <div
      role="group"
      aria-label="Filter requests by status"
      className="flex items-center gap-2 overflow-x-auto pb-1"
    >
      {STATUS_TABS.map((tab) => {
        const isActive = selected === tab.value;
        const count = getCount(tab.value);
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelect(tab.value)}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold tabular-nums transition-colors sm:min-h-[36px] ${
              isActive
                ? 'bg-[#0F1E33] text-[#FAF9F6] shadow-sm'
                : 'border border-[#E5E3DC] bg-white text-[#475569] hover:border-[#D5DFEC] hover:bg-[#EBF0F6] hover:text-[#0F1E33]'
            }`}
          >
            {`${tab.label} (${count})`}
          </button>
        );
      })}
    </div>
  );
}
