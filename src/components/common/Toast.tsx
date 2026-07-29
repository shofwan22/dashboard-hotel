import { Bell, X, ArrowRight } from 'lucide-react';
import { Card } from './Card';

export interface ToastMessage {
  id: string;
  orderId: string;
  guestName: string;
  roomNumber: string;
  service: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onCloseToast: (id: string) => void;
  onViewOrder: (orderId: string) => void;
}

export function ToastContainer({ toasts, onCloseToast, onViewOrder }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <Card
          key={toast.id}
          className="pointer-events-auto border-l-4 border-l-indigo-600 dark:border-l-indigo-400 p-4 flex gap-3 shadow-lg bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 animate-slide-in"
        >
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
            <Bell className="w-4 h-4 animate-bounce" />
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">New Request Received</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5 truncate">
              {toast.guestName} (Room {toast.roomNumber}) requested {toast.service}
            </p>
            
            <div className="flex items-center gap-3 mt-2">
              <button
                onClick={() => onViewOrder(toast.orderId)}
                className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View Request</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                onClick={() => onCloseToast(toast.id)}
                className="text-[10px] font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
          
          <button
            onClick={() => onCloseToast(toast.id)}
            className="shrink-0 p-1 text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </Card>
      ))}
    </div>
  );
}
