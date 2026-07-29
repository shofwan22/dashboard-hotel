import { Search, SlidersHorizontal, ArrowUpDown, X, ChevronDown } from 'lucide-react';
import type { OrderStatus, PaymentStatus, ServiceType, SortOption } from '../../types/order';
import { FILTER_STATUS_OPTIONS, FILTER_SERVICE_OPTIONS, FILTER_PAYMENT_OPTIONS, SORT_OPTIONS } from '../../constants/options';

interface OrderFiltersProps {
  search: string;
  statusFilter: OrderStatus | 'ALL' | 'SLA_BREACHED';
  serviceFilter: ServiceType | 'ALL';
  paymentFilter: PaymentStatus | 'ALL';
  sortBy: SortOption;
  
  onSearchChange: (val: string) => void;
  onStatusChange: (val: OrderStatus | 'ALL' | 'SLA_BREACHED') => void;
  onServiceChange: (val: ServiceType | 'ALL') => void;
  onPaymentChange: (val: PaymentStatus | 'ALL') => void;
  onSortChange: (val: SortOption) => void;
  onResetFilters: () => void;
}

export function OrderFilters({
  search,
  statusFilter,
  serviceFilter,
  paymentFilter,
  sortBy,
  onSearchChange,
  onStatusChange,
  onServiceChange,
  onPaymentChange,
  onSortChange,
  onResetFilters
}: OrderFiltersProps) {
  const isFiltered =
    search !== '' ||
    statusFilter !== 'ALL' ||
    serviceFilter !== 'ALL' ||
    paymentFilter !== 'ALL';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs">
      {/* Search Input & Dropdown Filters Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        {/* Multi-Field Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search guest name, room (e.g. 204), or order ID..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 font-medium text-slate-900 dark:text-white"
          />
          {search && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dropdown Select Filters */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
          {/* Service Filter */}
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <div className="relative">
              <select
                value={serviceFilter}
                onChange={(e) => onServiceChange(e.target.value as any)}
                className="appearance-none pl-3 pr-9 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option disabled>Service Category</option>
                {FILTER_SERVICE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s === 'ALL' ? 'All Services' : s}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-450 dark:text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Payment Filter */}
          <div className="relative">
            <select
              value={paymentFilter}
              onChange={(e) => onPaymentChange(e.target.value as any)}
              className="appearance-none pl-3 pr-9 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option disabled>Payment Status</option>
              {FILTER_PAYMENT_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p === 'ALL' ? 'All Payments' : p}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-450 dark:text-slate-400 pointer-events-none" />
          </div>

          {/* Sorting */}
          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as any)}
                className="appearance-none pl-3 pr-9 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-450 dark:text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Reset Filters Shortcut */}
          {isFiltered && (
            <button
              onClick={onResetFilters}
              className="px-3 py-2 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 text-slate-655 dark:text-slate-350 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Status tabs bar */}
      <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin">
          {FILTER_STATUS_OPTIONS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                onClick={() => onStatusChange(tab.value)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap border ${
                  active
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
