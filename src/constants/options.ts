import type { OrderStatus, PaymentStatus, ServiceType, SortOption } from '../types/order';

export const FILTER_STATUS_OPTIONS: { label: string; value: OrderStatus | 'ALL' | 'SLA_BREACHED' }[] = [
  { label: 'All Requests', value: 'ALL' },
  { label: 'New', value: 'New' },
  { label: 'Acknowledged', value: 'Acknowledged' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Completed', value: 'Completed' },
  { label: 'Cancelled', value: 'Cancelled' },
  { label: 'Pending Approval', value: 'Pending Approval' },
  { label: 'SLA Overdue', value: 'SLA_BREACHED' }
];

export const FILTER_SERVICE_OPTIONS: (ServiceType | 'ALL')[] = [
  'ALL',
  'Room Service',
  'Housekeeping',
  'Laundry',
  'Extra Bed',
  'Spa & Massage'
];

export const FILTER_PAYMENT_OPTIONS: (PaymentStatus | 'ALL')[] = [
  'ALL', 
  'Paid', 
  'Pending', 
  'Failed'
];

export const SORT_OPTIONS: { label: string; value: SortOption }[] = [
  { label: 'Newest First', value: 'newest' },
  { label: 'Oldest First', value: 'oldest' },
  { label: 'Highest Amount', value: 'amount-desc' },
  { label: 'Lowest Amount', value: 'amount-asc' },
  { label: 'SLA Urgency', value: 'sla-urgency' }
];
