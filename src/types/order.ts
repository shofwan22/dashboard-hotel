export type OrderStatus =
  | 'New'
  | 'Acknowledged'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled'
  | 'Pending Approval';

export type PaymentStatus = 'Paid' | 'Pending' | 'Failed';

export type ServiceType =
  | 'Room Service'
  | 'Housekeeping'
  | 'Laundry'
  | 'Extra Bed'
  | 'Spa & Massage';

export interface AuditEntry {
  id: string;
  timestamp: string; // ISO 8601 string
  previousStatus?: OrderStatus;
  newStatus: OrderStatus;
  actor: string;
  note?: string;
}

export interface Order {
  id: string;
  guestName: string;
  roomNumber: string;
  service: ServiceType;
  quantity: number;
  amount: number;
  specialRequest: string;
  orderTime: string; // ISO 8601 string
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  requiresApproval?: boolean;
  approvalStatus?: 'Pending' | 'Approved' | 'Rejected';
  auditLog: AuditEntry[];
}

export type SortOption =
  | 'newest'
  | 'oldest'
  | 'amount-desc'
  | 'amount-asc'
  | 'sla-urgency';

export type ViewMode = 'table' | 'grid' | 'kanban';

export interface FilterState {
  search: string;
  status: OrderStatus | 'ALL' | 'SLA_BREACHED';
  service: ServiceType | 'ALL';
  paymentStatus: PaymentStatus | 'ALL';
  sortBy: SortOption;
  viewMode: ViewMode;
}

export interface ServiceMetrics {
  service: ServiceType;
  count: number;
  revenue: number;
  percentage: number;
}

export interface DashboardMetrics {
  activeGuests: number;
  pendingOrders: number;
  revenueToday: number;
  completedOrders: number;
  averageOrderValue: number;
  slaBreachedCount: number;
  failedPaymentCount: number;
  topServices: ServiceMetrics[];
}
