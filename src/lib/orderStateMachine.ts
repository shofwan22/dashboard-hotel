import type { Order, OrderStatus, AuditEntry } from '../types/order';

/**
 * Valid lifecycle transitions for hotel service orders:
 * New -> Acknowledged -> In Progress -> Completed
 * An order can be Cancelled from any non-final state.
 * Pending Approval orders can transition to Acknowledged (Approved) or Cancelled (Rejected).
 */
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  'New': ['Acknowledged', 'Cancelled'],
  'Acknowledged': ['In Progress', 'Cancelled'],
  'In Progress': ['Completed', 'Cancelled'],
  'Pending Approval': ['Acknowledged', 'Cancelled'],
  'Completed': [], // Terminal
  'Cancelled': []  // Terminal
};

/**
 * Returns true if transition from currentStatus to targetStatus is valid according to the state machine.
 */
export function canTransition(currentStatus: OrderStatus, targetStatus: OrderStatus): boolean {
  if (currentStatus === targetStatus) return false;
  return ALLOWED_TRANSITIONS[currentStatus]?.includes(targetStatus) ?? false;
}

/**
 * Returns array of available next valid statuses for an order.
 */
export function getNextAvailableStatuses(currentStatus: OrderStatus): OrderStatus[] {
  return ALLOWED_TRANSITIONS[currentStatus] || [];
}

/**
 * Executes a valid state machine transition on an order, appending an audit log record.
 * Throws an error if the transition is invalid.
 */
export function transitionOrder(
  order: Order,
  targetStatus: OrderStatus,
  actor: string = 'Staff',
  note?: string
): Order {
  if (!canTransition(order.status, targetStatus)) {
    throw new Error(
      `Invalid status transition: Cannot move order ${order.id} from '${order.status}' to '${targetStatus}'.`
    );
  }

  const nowIso = new Date().toISOString();
  const auditEntry: AuditEntry = {
    id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: nowIso,
    previousStatus: order.status,
    newStatus: targetStatus,
    actor,
    note
  };

  return {
    ...order,
    status: targetStatus,
    approvalStatus:
      order.status === 'Pending Approval'
        ? targetStatus === 'Acknowledged'
          ? 'Approved'
          : 'Rejected'
        : order.approvalStatus,
    auditLog: [auditEntry, ...(order.auditLog || [])]
  };
}
