import type { OrderStatus, PaymentStatus, ServiceType } from '../types/order';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date);
}

export function getStatusBadgeVariant(status: OrderStatus, isSlaBreached: boolean = false): string {
  if (isSlaBreached) {
    return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800';
  }
  
  switch (status) {
    case 'New':
      return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800';
    case 'Acknowledged':
    case 'Pending Approval':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800';
    case 'In Progress':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-800';
    case 'Completed':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800';
    case 'Cancelled':
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800';
  }
}

export function getPaymentBadgeVariant(status: PaymentStatus): string {
  switch (status) {
    case 'Paid':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800';
    case 'Pending':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800';
    case 'Failed':
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200';
  }
}

export function getServiceColor(service: ServiceType): string {
  switch (service) {
    case 'Room Service':
      return '#487b57'; // Forest Green
    case 'Housekeeping':
      return '#e8a068'; // Warm Peach
    case 'Spa & Massage':
      return '#76c7c0'; // Soft Turquoise
    case 'Laundry':
      return '#c48b9f'; // Dusty Rose
    case 'Extra Bed':
      return '#d4a359'; // Warm Gold
    default:
      return '#4f46e5'; // Brand Indigo
  }
}

export function getBadgeVariant(status: string): 'blue' | 'amber' | 'indigo' | 'emerald' | 'rose' | 'slate' {
  switch (status) {
    case 'New':
      return 'blue';
    case 'Acknowledged':
    case 'Pending Approval':
      return 'amber';
    case 'In Progress':
      return 'indigo';
    case 'Completed':
    case 'Paid':
      return 'emerald';
    case 'Failed':
    case 'Cancelled':
      return 'rose';
    default:
      return 'slate';
  }
}
