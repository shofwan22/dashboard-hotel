import type { Order, OrderStatus } from '../types/order';

export const SLA_THRESHOLD_MINUTES = 15;

/**
 * Calculates elapsed time in minutes from order creation timestamp.
 */
export function getElapsedMinutes(orderTimeIso: string, now: Date = new Date()): number {
  const orderTimeMs = new Date(orderTimeIso).getTime();
  if (isNaN(orderTimeMs)) return 0;
  const elapsedMs = Math.max(0, now.getTime() - orderTimeMs);
  return Math.floor(elapsedMs / (1000 * 60));
}

/**
 * Determines whether an order has breached its SLA threshold (15 minutes in 'New' status).
 */
export function isSlaBreached(orderTimeIso: string, status: OrderStatus, now: Date = new Date()): boolean {
  if (status !== 'New') return false;
  return getElapsedMinutes(orderTimeIso, now) >= SLA_THRESHOLD_MINUTES;
}

/**
 * Formats SLA elapsed time string for UI badges (e.g. "18m ago" or "4m ago").
 */
export function getFormattedSlaTimer(orderTimeIso: string, now: Date = new Date()): string {
  const mins = getElapsedMinutes(orderTimeIso, now);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  const remainingMins = mins % 60;
  return `${hrs}h ${remainingMins}m ago`;
}

/**
 * Counts total orders currently breaching SLA (>15 mins in 'New' status).
 */
export function countSlaBreaches(orders: Order[], now: Date = new Date()): number {
  return orders.filter(o => isSlaBreached(o.orderTime, o.status, now)).length;
}
