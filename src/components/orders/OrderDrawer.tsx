import { useState } from 'react';
import type { Order, OrderStatus } from '../../types/order';
import { formatCurrency, formatDateTime, getBadgeVariant } from '../../lib/formatters';
import { isSlaBreached } from '../../lib/slaUtils';
import { getNextAvailableStatuses } from '../../lib/orderStateMachine';
import { X, AlertTriangle, ShieldAlert, Check, Play, KeyRound, Ban } from 'lucide-react';
import { Badge } from '../common/Badge';
import { CancelConfirmModal } from '../common/CancelConfirmModal';

interface OrderDrawerProps {
  order: Order | null;
  onClose: () => void;
  onUpdateStatus: (id: string, status: OrderStatus, note?: string, actor?: string) => Promise<any>;
  isUpdating: boolean;
}

export function OrderDrawer({ order, onClose, onUpdateStatus, isUpdating }: OrderDrawerProps) {
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [showOverrideForm, setShowOverrideForm] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  if (!order) return null;

  const breached = isSlaBreached(order.orderTime, order.status);


  const handleManagerApproval = async (approved: boolean) => {
    if (pin !== '1234') {
      setPinError('Invalid Manager PIN. Use 1234.');
      return;
    }
    setPinError('');
    
    const targetStatus: OrderStatus = approved ? 'Acknowledged' : 'Cancelled';
    const note = approved ? 'Manager approved capacity override' : 'Manager rejected capacity override';
    
    try {
      await onUpdateStatus(order.id, targetStatus, note, 'Hotel Manager');
      setPin('');
      setShowOverrideForm(false);
    } catch {
      setPinError('Failed to save approval decision.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
      <div className="absolute inset-0 overflow-hidden">
        {/* Backdrop overlay */}
        <div
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-200"
        />

        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
          <div className="pointer-events-auto w-screen max-w-md transform bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 transition-all duration-300 shadow-xl flex flex-col h-full">
            
            {/* Drawer Header */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Order Details</span>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white font-mono mt-0.5">{order.id}</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              
              {/* SLA Overdue Notice */}
              {breached && (
                <div className="p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-250 dark:border-rose-900 rounded-xl flex items-start gap-3 animate-pulse">
                  <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-450 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-rose-800 dark:text-rose-400">SLA Threshold Breached</h4>
                    <p className="text-[11px] text-rose-700 dark:text-rose-350 mt-0.5 leading-relaxed">
                      This order has been in New status for over 15 minutes without response. Take action immediately.
                    </p>
                  </div>
                </div>
              )}

              {/* Status and Payment Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Order Status</span>
                  <div>
                    <Badge variant={getBadgeVariant(order.status)} pulsing={order.status === 'New'}>
                      {order.status}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Payment</span>
                  <div>
                    <Badge variant={getBadgeVariant(order.paymentStatus)}>
                      {order.paymentStatus}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Guest Details */}
              <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-150 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Guest & Room Information</h4>
                <div className="grid grid-cols-2 gap-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 font-medium">Guest Name</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">{order.guestName}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Room Number</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">Room {order.roomNumber}</p>
                  </div>
                </div>
              </div>

              {/* Requested Items details */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Service Requested</h4>
                <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden text-xs">
                  <div className="bg-slate-50 dark:bg-slate-800/40 p-3 border-b border-slate-200 dark:border-slate-800 flex justify-between font-bold text-slate-700 dark:text-slate-350">
                    <span>{order.service}</span>
                    <span>Qty: {order.quantity}</span>
                  </div>
                  <div className="p-3 flex justify-between items-center text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900">
                    <span className="text-slate-450 dark:text-slate-400">Total Price</span>
                    <span className="font-extrabold text-sm">{formatCurrency(order.amount)}</span>
                  </div>
                </div>
              </div>

              {/* Manager Override Section */}
              {order.status === 'Pending Approval' && (
                <div className="border border-amber-200 bg-amber-50/40 dark:border-amber-900 dark:bg-amber-955/10 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <h4 className="text-xs font-bold text-amber-800 dark:text-amber-400">Capacity Limit Warning</h4>
                  </div>
                  <p className="text-[11px] text-amber-700 dark:text-amber-350 leading-relaxed">
                    This order requests **{order.quantity} Extra Beds** which exceeds standard room capacity. Requires Manager PIN override.
                  </p>

                  {!showOverrideForm ? (
                    <button
                      onClick={() => setShowOverrideForm(true)}
                      className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      Enter Manager override
                    </button>
                  ) : (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Enter Manager PIN (1234)</label>
                        <input
                          type="password"
                          value={pin}
                          onChange={(e) => {
                            setPin(e.target.value);
                            setPinError('');
                          }}
                          placeholder="••••"
                          className="w-full px-3 py-2 border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-amber-500 font-mono text-center text-xs tracking-widest text-slate-900 dark:text-white"
                        />
                        {pinError && <p className="text-[10px] font-semibold text-rose-600 mt-1">{pinError}</p>}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleManagerApproval(false)}
                          disabled={isUpdating}
                          className="py-2 border border-rose-200 bg-rose-50 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-955/20 text-rose-700 dark:text-rose-400 rounded-xl font-bold text-xs cursor-pointer flex items-center justify-center gap-1 transition-all"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          Reject
                        </button>
                        <button
                          onClick={() => handleManagerApproval(true)}
                          disabled={isUpdating}
                          className="py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs cursor-pointer flex items-center justify-center gap-1 transition-all shadow-xs"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Approve
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* State Machine Transition Buttons (staff actions) */}
              {order.status !== 'Pending Approval' && getNextAvailableStatuses(order.status).length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Order Actions</h4>
                  
                  <div className="flex flex-col gap-2">
                    {order.status === 'New' && (
                      <button
                        onClick={() => onUpdateStatus(order.id, 'Acknowledged')}
                        disabled={isUpdating}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
                      >
                        <Check className="w-4 h-4" />
                        Acknowledge Request
                      </button>
                    )}

                    {order.status === 'Acknowledged' && (
                      <button
                        onClick={() => onUpdateStatus(order.id, 'In Progress')}
                        disabled={isUpdating}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        Start Progress
                      </button>
                    )}

                    {order.status === 'In Progress' && (
                      <button
                        onClick={() => onUpdateStatus(order.id, 'Completed')}
                        disabled={isUpdating}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
                      >
                        <Check className="w-4 h-4" />
                        Mark as Completed
                      </button>
                    )}

                    {/* Standard Cancel Option from active states */}
                    {['New', 'Acknowledged', 'In Progress'].includes(order.status) && (
                      <button
                        onClick={() => setShowCancelModal(true)}
                        disabled={isUpdating}
                        className="w-full py-2 border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        Cancel Request
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Audit Timeline Section */}
              <div className="space-y-3.5">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Audit Log History</h4>
                
                <div className="relative border-l border-slate-200 dark:border-slate-850 ml-3 pl-5 space-y-4 text-[11px] leading-relaxed">
                  {order.auditLog && order.auditLog.map((log, i) => (
                    <div key={log.id} className="relative">
                      {/* Timeline dot */}
                      <span className="absolute -left-[27px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 ring-4 ring-white dark:ring-slate-900">
                        {i === 0 && <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />}
                      </span>

                      <div>
                        <div className="flex items-center justify-between text-slate-450 dark:text-slate-400 font-medium">
                          <span>
                            <span className="font-bold text-slate-700 dark:text-slate-250">{log.actor}</span>
                            {' transitioned from '}
                            <span className="font-semibold text-slate-600 dark:text-slate-350">{log.previousStatus}</span>
                            {' to '}
                            <span className="font-bold text-slate-800 dark:text-slate-200">{log.newStatus}</span>
                          </span>
                          <span className="text-[10px] whitespace-nowrap ml-2">
                            {formatDateTime(log.timestamp)}
                          </span>
                        </div>
                        {log.note && (
                          <div className="mt-1 bg-slate-50 dark:bg-slate-850 p-2 rounded-lg border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-350 italic">
                            "{log.note}"
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {/* Placed timeline bottom endpoint */}
                  <div className="relative">
                    <span className="absolute -left-[27px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 ring-4 ring-white dark:ring-slate-900" />
                    <div className="text-slate-400 font-medium">
                      Order created and placed.
                      <span className="text-[10px] float-right">
                        {formatDateTime(order.orderTime)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>

      {/* Custom Confirmation Modal for Cancellation */}
      <CancelConfirmModal
        isOpen={showCancelModal}
        orderId={order.id}
        onClose={() => setShowCancelModal(false)}
        onConfirm={async (reason) => {
          await onUpdateStatus(order.id, 'Cancelled', reason);
          setShowCancelModal(false);
        }}
        isPending={isUpdating}
      />
    </div>
  );
}
