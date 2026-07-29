import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Card } from './Card';

interface CancelConfirmModalProps {
  isOpen: boolean;
  orderId: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isPending: boolean;
}

export function CancelConfirmModal({
  isOpen,
  orderId,
  onClose,
  onConfirm,
  isPending
}: CancelConfirmModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please provide a reason for cancellation.');
      return;
    }
    setError('');
    onConfirm(reason);
    setReason('');
  };

  return (
    <div className="fixed inset-0 z-55 overflow-y-auto" role="dialog" aria-modal="true">
      <div className="flex min-h-screen items-center justify-center p-4 text-center">
        {/* Backdrop overlay */}
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-200"
        />

        {/* Modal card content */}
        <Card className="relative w-full max-w-md transform overflow-hidden bg-white dark:bg-slate-900 p-6 text-left align-middle shadow-xl transition-all border border-slate-200 dark:border-slate-800 rounded-2xl z-10 space-y-4">
          
          {/* Header Title with Warning Icon */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-455">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Cancel Request
                </h3>
                <p className="text-[10px] font-mono text-slate-450 dark:text-slate-400 mt-0.5">
                  Confirm cancellation for {orderId}
                </p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              disabled={isPending}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Description warning */}
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
            Are you sure you want to cancel this guest request? This action cannot be undone. Every cancellation requires a reason for guest and management auditing.
          </p>

          {/* Input field Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mb-1">
                Reason for Cancellation <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setError('');
                }}
                disabled={isPending}
                placeholder="e.g., Guest changed their mind, requested item is out of stock, etc..."
                rows={3}
                className="w-full px-3 py-2.5 border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-rose-500 text-xs font-semibold leading-relaxed text-slate-900 dark:text-white"
              />
              {error && <p className="text-[10px] font-semibold text-rose-600 mt-1">{error}</p>}
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="px-3.5 py-2 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl font-bold text-xs cursor-pointer transition-all disabled:opacity-50"
              >
                Keep Request
              </button>
              
              <button
                type="submit"
                disabled={isPending}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs cursor-pointer transition-all flex items-center gap-1 shadow-xs disabled:opacity-75 disabled:cursor-not-allowed"
              >
                Confirm Cancel
              </button>
            </div>
          </form>
          
        </Card>
      </div>
    </div>
  );
}
