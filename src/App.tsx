import { useState } from 'react';
import { useOrders, useUpdateOrderStatus } from './hooks/useOrders';
import { useDashboardMetrics } from './hooks/useDashboardMetrics';
import { useQueryParams } from './hooks/useQueryParams';
import { useFilteredOrders } from './hooks/useFilteredOrders';
import { useOrderSimulator } from './hooks/useOrderSimulator';
import { Header } from './components/layout/Header';
import { DashboardOverview } from './components/dashboard/DashboardOverview';
import { OrderFilters } from './components/orders/OrderFilters';
import { OrderTable } from './components/orders/OrderTable';
import { OrderCardGrid } from './components/orders/OrderCardGrid';
import { OrderDrawer } from './components/orders/OrderDrawer';
import { ToastContainer } from './components/common/Toast';
import { DebugSandbox } from './components/common/DebugSandbox';
import { RefreshCw, ShieldAlert, LayoutGrid, Table } from 'lucide-react';

export default function App() {
  const { data: orders, isLoading, isError, error, refetch, isFetching } = useOrders();
  const metrics = useDashboardMetrics(orders);
  const updateStatusMutation = useUpdateOrderStatus();
  const { filters, setFilters, resetFilters } = useQueryParams();
  
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  
  // Decoupled hooks for simulator loop and filters/sorting logic
  const { toasts, setToasts, audioEnabled, setAudioEnabled } = useOrderSimulator();
  const sortedOrders = useFilteredOrders(orders, filters);

  const selectedOrder = orders?.find((o) => o.id === selectedOrderId) || null;

  const handleFilterSlaBreached = () => {
    setFilters({ status: 'SLA_BREACHED' });
    setTimeout(() => {
      const element = document.getElementById('orders-section');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 p-4 sm:p-6 lg:p-8 font-sans transition-colors duration-200">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header Navigation */}
        <Header
          audioEnabled={audioEnabled}
          onToggleAudio={() => setAudioEnabled(!audioEnabled)}
        />

        {/* Loading Skeleton State */}
        {isLoading && (
          <div className="cmpnion-card p-12 text-center space-y-3 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
            <RefreshCw className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin mx-auto" />
            <p className="text-sm font-medium text-slate-500">Loading hotel dashboard operational metrics...</p>
          </div>
        )}

        {/* Error State with Retry Button */}
        {isError && (
          <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/20 p-6 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 space-y-3">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />
              <div>
                <h3 className="font-bold text-base">Unable to Load Dashboard Data</h3>
                <p className="text-xs text-rose-700 dark:text-rose-300">{error.message}</p>
              </div>
            </div>
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="mt-2 px-4 py-2.5 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition-all shadow-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-75 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
              {isFetching ? 'Connecting...' : 'Retry Connection'}
            </button>
          </div>
        )}

        {/* Dashboard Overview Section (Metrics, Revenue Chart, Service Status) */}
        {!isLoading && !isError && orders && (
          <>
            <DashboardOverview
              metrics={metrics}
              onFilterSlaBreached={handleFilterSlaBreached}
            />

            {/* Filter toolbar & search controls wrapper with scroll id */}
            <div id="orders-section" className="scroll-mt-6">
              <OrderFilters
                search={filters.search}
                statusFilter={filters.status}
                serviceFilter={filters.service}
                paymentFilter={filters.paymentStatus}
                sortBy={filters.sortBy}
                onSearchChange={(search) => setFilters({ search })}
                onStatusChange={(status) => setFilters({ status })}
                onServiceChange={(service) => setFilters({ service })}
                onPaymentChange={(paymentStatus) => setFilters({ paymentStatus })}
                onSortChange={(sortBy) => setFilters({ sortBy })}
                onResetFilters={resetFilters}
              />
            </div>

            {/* View Mode Toggle & Result Count */}
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Showing {sortedOrders.length} of {orders.length} requests
              </span>

              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-xl shadow-2xs">
                <div className="group relative">
                  <button
                    onClick={() => setFilters({ viewMode: 'table' })}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                      filters.viewMode === 'table'
                        ? 'bg-slate-100 dark:bg-slate-800 text-indigo-650 dark:text-indigo-400'
                        : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                    }`}
                  >
                    <Table className="w-4 h-4" />
                  </button>
                  <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 scale-75 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all duration-150 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-md whitespace-nowrap pointer-events-none z-10">
                    Table View
                  </span>
                </div>

                <div className="group relative">
                  <button
                    onClick={() => setFilters({ viewMode: 'grid' })}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                      filters.viewMode === 'grid'
                        ? 'bg-slate-100 dark:bg-slate-800 text-indigo-650 dark:text-indigo-400'
                        : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 scale-75 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all duration-150 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-md whitespace-nowrap pointer-events-none z-10">
                    Grid View
                  </span>
                </div>
              </div>
            </div>

            {/* Orders List View */}
            {filters.viewMode === 'grid' ? (
              <OrderCardGrid
                orders={sortedOrders}
                onUpdateStatus={(id, status) => {
                  updateStatusMutation.mutate({ id, newStatus: status });
                }}
                onSelectOrder={(o) => setSelectedOrderId(o.id)}
              />
            ) : (
              <OrderTable
                orders={sortedOrders}
                onUpdateStatus={(id, status) => {
                  updateStatusMutation.mutate({ id, newStatus: status });
                }}
                isUpdating={updateStatusMutation.isPending}
                onSelectOrder={(o) => setSelectedOrderId(o.id)}
              />
            )}

            {/* Slide-over Drawer for Order details & timeline */}
            <OrderDrawer
              order={selectedOrder}
              onClose={() => setSelectedOrderId(null)}
              onUpdateStatus={async (id, status, note, actor) => {
                return updateStatusMutation.mutateAsync({ id, newStatus: status, note, actor });
              }}
              isUpdating={updateStatusMutation.isPending}
            />

            {/* Real-time incoming order toasts */}
            <ToastContainer
              toasts={toasts}
              onCloseToast={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
              onViewOrder={(orderId) => {
                setSelectedOrderId(orderId);
                setToasts((prev) => prev.filter((t) => t.orderId !== orderId));
                setTimeout(() => {
                  const element = document.getElementById('orders-section');
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }, 100);
              }}
            />
          </>
        )}

        {/* Developer Sandbox Debug Tools (Rendered unconditionally) */}
        <DebugSandbox />
      </div>
    </div>
  );
}
