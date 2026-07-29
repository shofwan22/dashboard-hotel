import type { DashboardMetrics } from '../../types/order';
import { MetricsCards } from './MetricsCards';
import { RevenueChart } from './RevenueChart';
import { TopServicesChart } from './TopServicesChart';
import { SlaAlertBanner } from './SlaAlertBanner';

interface DashboardOverviewProps {
  metrics: DashboardMetrics;
  onFilterSlaBreached?: () => void;
}

export function DashboardOverview({ metrics, onFilterSlaBreached }: DashboardOverviewProps) {
  return (
    <section className="space-y-6">
      {/* SLA Emergency Warning Banner (Surfaced when SLA breaches exist) */}
      <SlaAlertBanner
        slaBreachedCount={metrics.slaBreachedCount}
        onFilterSlaBreached={onFilterSlaBreached}
      />

      {/* Top 6 KPI Metric Cards */}
      <MetricsCards
        metrics={metrics}
        onFilterSlaBreached={onFilterSlaBreached}
      />

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <div>
          <TopServicesChart services={metrics.topServices} />
        </div>
      </div>
    </section>
  );
}
