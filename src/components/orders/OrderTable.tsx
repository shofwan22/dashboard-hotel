import type { Order, OrderStatus } from '../../types/order';
import { formatCurrency, getBadgeVariant } from '../../lib/formatters';
import { isSlaBreached, getFormattedSlaTimer } from '../../lib/slaUtils';
import { AlertTriangle, CheckCircle2, Play, Check, ShieldAlert } from 'lucide-react';
import { Badge } from '../common/Badge';

interface OrderTableProps {
  orders: Order[];
  onUpdateStatus: (id: string, newStatus: OrderStatus) => void;
  isUpdating: boolean;
  onSelectOrder: (order: Order) => void;
}

export function OrderTable({ orders, onUpdateStatus, isUpdating, onSelectOrder }: OrderTableProps) {
  if (orders.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
        <ShieldAlert className="w-8 h-8 text-slate-400 mx-auto mb-2" />
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No orders found</p>
        <p className="text-xs text-slate-400">Try adjusting your filters or search criteria.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-200">
          Recent Requests ({orders.length})
        </h2>
        {isUpdating && <span className="text-xs text-indigo-600 dark:text-indigo-400 animate-pulse font-semibold">Updating...</span>}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-50 dark:bg-slate-800/30 text-slate-500 dark:text-slate-450 font-bold border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-5 py-3.5">Order ID</th>
              <th className="px-5 py-3.5">Guest Info</th>
              <th className="px-5 py-3.5">Service Requested</th>
              <th className="px-5 py-3.5">Amount</th>
              <th className="px-5 py-3.5">SLA / Time</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Payment</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {orders.map((o) => {
              const breached = isSlaBreached(o.orderTime, o.status);
              

              return (
                <tr
                  key={o.id}
                  className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/20 transition-colors ${
                    breached ? 'bg-rose-50/50 dark:bg-rose-955/10 sla-breached-glow' : ''
                  }`}
                >
                  {/* Order ID */}
                  <td
                    onClick={() => onSelectOrder(o)}
                    className="px-5 py-4 font-mono font-bold text-slate-900 dark:text-white cursor-pointer hover:text-indigo-650"
                  >
                    {o.id}
                  </td>
                  
                  {/* Guest & Room */}
                  <td onClick={() => onSelectOrder(o)} className="px-5 py-4 cursor-pointer">
                    <div className="font-bold text-slate-850 dark:text-slate-200">{o.guestName}</div>
                    <div className="text-slate-550 dark:text-slate-400 font-medium text-[11px] mt-0.5">Room {o.roomNumber}</div>
                  </td>
                  
                  {/* Service & Qty */}
                  <td onClick={() => onSelectOrder(o)} className="px-5 py-4 cursor-pointer">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{o.service}</div>
                    <div className="text-slate-550 dark:text-slate-400 text-[11px] mt-0.5">Quantity: {o.quantity}</div>
                  </td>
                  
                  {/* Amount */}
                  <td onClick={() => onSelectOrder(o)} className="px-5 py-4 font-bold text-slate-900 dark:text-white cursor-pointer">
                    {formatCurrency(o.amount)}
                  </td>
                  
                  {/* SLA Aging Indicator */}
                  <td onClick={() => onSelectOrder(o)} className="px-5 py-4 cursor-pointer">
                    <div className="flex items-center gap-1.5">
                      {breached && (
                        <span className="flex items-center gap-1 text-rose-600 dark:text-rose-455 font-bold animate-pulse text-[11px]">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          OVERDUE
                        </span>
                      )}
                      <span className="text-slate-555 dark:text-slate-450 font-medium">
                        {getFormattedSlaTimer(o.orderTime)}
                      </span>
                    </div>
                  </td>
                  
                  {/* Order Status Badge */}
                  <td onClick={() => onSelectOrder(o)} className="px-5 py-4 cursor-pointer">
                    <Badge variant={getBadgeVariant(o.status)} pulsing={o.status === 'New'}>
                      {o.status}
                    </Badge>
                  </td>
                  
                  {/* Payment Status Badge */}
                  <td onClick={() => onSelectOrder(o)} className="px-5 py-4 cursor-pointer">
                    <Badge variant={getBadgeVariant(o.paymentStatus)}>
                      {o.paymentStatus}
                    </Badge>
                  </td>
                  
                  {/* Quick Action buttons */}
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {o.status === 'New' && (
                        <button
                          onClick={() => onUpdateStatus(o.id, 'Acknowledged')}
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-755 text-white font-semibold text-[11px] transition-all flex items-center gap-1 cursor-pointer hover:opacity-90 shadow-xs"
                        >
                          <Check className="w-3 h-3" />
                          Acknowledge
                        </button>
                      )}
                      
                      {o.status === 'Acknowledged' && (
                        <button
                          onClick={() => onUpdateStatus(o.id, 'In Progress')}
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-755 text-white font-semibold text-[11px] transition-all flex items-center gap-1 cursor-pointer hover:opacity-90 shadow-xs"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          Start Progress
                        </button>
                      )}
                      
                      {o.status === 'In Progress' && (
                        <button
                          onClick={() => onUpdateStatus(o.id, 'Completed')}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] transition-all flex items-center gap-1 cursor-pointer shadow-xs"
                        >
                          <Check className="w-3 h-3" />
                          Complete
                        </button>
                      )}
                      
                      {(o.status === 'Completed' || o.status === 'Cancelled') && (
                        <span className="text-slate-400 dark:text-slate-500 font-medium text-[11px] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          Finalized
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
