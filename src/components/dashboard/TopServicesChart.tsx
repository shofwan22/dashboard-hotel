import type { ServiceMetrics } from '../../types/order';
import { getServiceColor, formatCurrency } from '../../lib/formatters';
import { Card } from '../common/Card';

interface TopServicesChartProps {
  services: ServiceMetrics[];
}

export function TopServicesChart({ services }: TopServicesChartProps) {
  const maxCount = Math.max(...services.map((s) => s.count), 1);

  return (
    <Card className="flex flex-col justify-between h-full p-5">
      <div>
        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
          Service Status
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">Request volume breakdown by category</p>
      </div>

      <div className="mt-4 space-y-3.5">
        {services.map((item) => {
          const barWidthPercent = Math.max(12, Math.round((item.count / maxCount) * 100));
          const color = getServiceColor(item.service);

          return (
            <div key={item.service} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-slate-700 dark:text-slate-300 font-semibold truncate max-w-[120px] sm:max-w-none">
                  {item.service}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-950 dark:text-white">
                    {item.count} {item.count === 1 ? 'req' : 'reqs'}
                  </span>
                  <span className="text-slate-400 text-[11px]">({formatCurrency(item.revenue)})</span>
                </div>
              </div>

              {/* Custom rounded progress bar */}
              <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${barWidthPercent}%`,
                    backgroundColor: color
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
