import { AlertTriangle, ArrowRight, ShieldAlert } from 'lucide-react';
import { Card } from '../common/Card';

interface SlaAlertBannerProps {
  slaBreachedCount: number;
  onFilterSlaBreached?: () => void;
}

export function SlaAlertBanner({ slaBreachedCount, onFilterSlaBreached }: SlaAlertBannerProps) {
  if (slaBreachedCount <= 0) return null;

  return (
    <Card className="bg-rose-50 border-rose-200 dark:bg-rose-950/20 dark:border-rose-900 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 animate-pulse">
      <div className="flex items-start sm:items-center gap-3.5">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-600 text-white shadow-xs">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              Urgent Attention Required
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-black bg-rose-600 text-white shrink-0">
              {slaBreachedCount} {slaBreachedCount === 1 ? 'Order' : 'Orders'} Overdue
            </span>
          </div>
          <h3 className="text-xs sm:text-sm font-semibold text-rose-950 dark:text-rose-100 leading-normal">
            {slaBreachedCount === 1
              ? '1 guest request has been in New status for over 15 minutes without acknowledgment!'
              : `${slaBreachedCount} guest requests have exceeded the 15-minute SLA threshold without acknowledgment!`}
          </h3>
        </div>
      </div>

      {onFilterSlaBreached && (
        <button
          onClick={onFilterSlaBreached}
          className="inline-flex items-center justify-center gap-2 shrink-0 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2.5 transition-all shadow-xs cursor-pointer w-full lg:w-auto"
        >
          <span>View Overdue Orders</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </Card>
  );
}
