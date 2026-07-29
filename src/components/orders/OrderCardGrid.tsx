import type { Order, OrderStatus } from '../../types/order';
import { formatCurrency, getBadgeVariant } from '../../lib/formatters';
import { isSlaBreached, getFormattedSlaTimer } from '../../lib/slaUtils';
import { AlertTriangle, CheckCircle2, Play, Check, ShieldAlert } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Card } from '../common/Card';

interface OrderCardGridProps {
  orders: Order[];
  onUpdateStatus: (id: string, newStatus: OrderStatus) => void;
  onSelectOrder: (order: Order) => void;
}

export function OrderCardGrid({ orders, onUpdateStatus, onSelectOrder }: OrderCardGridProps) {
  if (orders.length === 0) {
    return (
      <Card className="p-12 text-center">
        <ShieldAlert className="w-8 h-8 text-slate-400 mx-auto mb-2" />
        <p className="text-sm font-semibold text-slate-655 dark:text-slate-400">No orders found</p>
        <p className="text-xs text-slate-400">Try adjusting your filters or search criteria.</p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {orders.map((o) => {
        const breached = isSlaBreached(o.orderTime, o.status);
        

        return (
          <Card
            key={o.id}
            className={`flex flex-col justify-between gap-4 p-4 border transition-all hover:scale-[1.01] ${
              breached ? 'bg-rose-500/5 dark:bg-rose-955/10 border-rose-200 dark:border-rose-900 sla-breached-glow' : ''
            }`}
          >
            {/* Clickable Card Body Area */}
            <div onClick={() => onSelectOrder(o)} className="cursor-pointer space-y-3 flex-1">
              {/* Top Bar: Order ID & Date/Time */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="font-mono font-bold text-slate-900 dark:text-white text-xs">
                  {o.id}
                </span>
                <span className="text-slate-500 dark:text-slate-400 text-[11px] font-medium">
                  {getFormattedSlaTimer(o.orderTime)}
                </span>
              </div>

              {/* Guest & Service Details */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-850 dark:text-slate-200 text-sm">{o.guestName}</h4>
                    <p className="text-slate-400 text-xs font-semibold">Room {o.roomNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900 dark:text-white text-sm">
                      {formatCurrency(o.amount)}
                    </p>
                    <p className="text-slate-450 dark:text-slate-400 text-[10px] font-medium">Quantity: {o.quantity}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/30 p-2.5 rounded-xl border border-slate-150 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-350">{o.service}</span>
                  {breached && (
                    <span className="flex items-center gap-1 text-rose-600 dark:text-rose-455 font-bold animate-pulse text-[10px]">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      SLA OVERDUE
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Badges and Actions Bar */}
            <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3">
              <div className="flex items-center gap-1.5">
                <Badge variant={getBadgeVariant(o.status)} pulsing={o.status === 'New'}>
                  {o.status}
                </Badge>
                <Badge variant={getBadgeVariant(o.paymentStatus)}>
                  {o.paymentStatus}
                </Badge>
              </div>

              <div>
                {o.status === 'New' && (
                  <button
                    onClick={() => onUpdateStatus(o.id, 'Acknowledged')}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-755 text-white font-semibold text-[11px] transition-all flex items-center gap-1 cursor-pointer shadow-xs"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Acknowledge
                  </button>
                )}

                {o.status === 'Acknowledged' && (
                  <button
                    onClick={() => onUpdateStatus(o.id, 'In Progress')}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-755 text-white font-semibold text-[11px] transition-all flex items-center gap-1 cursor-pointer shadow-xs"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Start Progress
                  </button>
                )}

                {o.status === 'In Progress' && (
                  <button
                    onClick={() => onUpdateStatus(o.id, 'Completed')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-750 text-white font-semibold text-[11px] transition-all flex items-center gap-1 cursor-pointer shadow-xs"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Complete
                  </button>
                )}

                {(o.status === 'Completed' || o.status === 'Cancelled') && (
                  <span className="text-slate-450 dark:text-slate-500 font-medium text-[11px] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    Finalized
                  </span>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
