import { Users, Clock, DollarSign, Package, TrendingUp, AlertTriangle } from 'lucide-react';
import type { DashboardMetrics } from '../../types/order';
import { formatCurrency } from '../../lib/formatters';
import { Card } from '../common/Card';

interface MetricsCardsProps {
  metrics: DashboardMetrics;
  onFilterSlaBreached?: () => void;
}

export function MetricsCards({ metrics, onFilterSlaBreached }: MetricsCardsProps) {
  return (
    <Card className="grid grid-cols-2 border border-slate-200 dark:border-slate-800 divide-x divide-y sm:divide-y-0 divide-slate-100 dark:divide-slate-850 sm:grid-cols-3 lg:grid-cols-6 overflow-hidden p-0 bg-white dark:bg-slate-900">
      {/* 1. Active Guests */}
      <MetricItem
        icon={Users}
        value={metrics.activeGuests}
        label="Active Guests"
      />

      {/* 2. Pending Requests */}
      <MetricItem
        icon={Clock}
        value={metrics.pendingOrders}
        label="Pending Requests"
      />

      {/* 3. Revenue Today */}
      <MetricItem
        icon={DollarSign}
        value={formatCurrency(metrics.revenueToday)}
        label="Revenue Today"
      />

      {/* 4. Completed Orders */}
      <MetricItem
        icon={Package}
        value={metrics.completedOrders}
        label="Completed Orders"
      />

      {/* 5. Average Order Value */}
      <MetricItem
        icon={TrendingUp}
        value={formatCurrency(metrics.averageOrderValue)}
        label="Avg Order Value"
      />

      {/* 6. SLA Breached Alert */}
      <MetricItem
        icon={AlertTriangle}
        value={metrics.slaBreachedCount}
        label="SLA Breached"
        isDanger={metrics.slaBreachedCount > 0}
        onClick={metrics.slaBreachedCount > 0 ? onFilterSlaBreached : undefined}
      />
    </Card>
  );
}

interface MetricItemProps {
  icon: React.ElementType;
  value: string | number;
  label: string;
  isDanger?: boolean;
  onClick?: () => void;
}

function MetricItem({ icon: Icon, value, label, isDanger, onClick }: MetricItemProps) {
  return (
    <div
      onClick={onClick}
      className={`p-4 sm:p-5 flex items-center gap-3.5 transition-all ${
        onClick ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40' : ''
      } ${isDanger ? 'bg-rose-50/60 dark:bg-rose-950/20' : ''}`}
    >
      <div
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl font-bold transition-transform ${
          isDanger
            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-450'
            : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
        }`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <div
          className={`font-bold text-lg sm:text-xl tracking-tight leading-none ${
            isDanger ? 'text-rose-700 dark:text-rose-400' : 'text-slate-900 dark:text-white'
          }`}
        >
          {value}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1 truncate">
          {label}
        </div>
      </div>
    </div>
  );
}
