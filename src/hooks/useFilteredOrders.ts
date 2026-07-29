import { useMemo } from 'react';
import type { Order, FilterState } from '../types/order';
import { isSlaBreached } from '../lib/slaUtils';

export function useFilteredOrders(orders: Order[] | undefined, filters: FilterState): Order[] {
  return useMemo(() => {
    if (!orders) return [];

    // 1. Filtering logic
    const filtered = orders.filter((o) => {
      // A. Multi-field Search
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matchesId = o.id.toLowerCase().includes(q);
        const matchesName = o.guestName.toLowerCase().includes(q);
        
        // Support searching like "room 204" or "rm 204"
        const cleanRoomQuery = q.replace(/\broom\b|\brm\b/g, '').trim();
        const matchesRoom = cleanRoomQuery !== '' && o.roomNumber.toString().toLowerCase().includes(cleanRoomQuery);
        
        if (!matchesId && !matchesName && !matchesRoom) {
          return false;
        }
      }

      // B. Status Filter
      if (filters.status !== 'ALL') {
        if (filters.status === 'SLA_BREACHED') {
          if (!isSlaBreached(o.orderTime, o.status)) {
            return false;
          }
        } else if (o.status !== filters.status) {
          return false;
        }
      }

      // C. Service Filter
      if (filters.service !== 'ALL' && o.service !== filters.service) {
        return false;
      }

      // D. Payment Filter
      if (filters.paymentStatus !== 'ALL' && o.paymentStatus !== filters.paymentStatus) {
        return false;
      }

      return true;
    });

    // 2. Sorting logic
    return [...filtered].sort((a, b) => {
      switch (filters.sortBy) {
        case 'oldest':
          return new Date(a.orderTime).getTime() - new Date(b.orderTime).getTime();
        case 'amount-desc':
          return b.amount - a.amount;
        case 'amount-asc':
          return a.amount - b.amount;
        case 'sla-urgency': {
          const aBreached = isSlaBreached(a.orderTime, a.status);
          const bBreached = isSlaBreached(b.orderTime, b.status);
          if (aBreached && !bBreached) return -1;
          if (!aBreached && bBreached) return 1;
          return new Date(b.orderTime).getTime() - new Date(a.orderTime).getTime();
        }
        case 'newest':
        default:
          return new Date(b.orderTime).getTime() - new Date(a.orderTime).getTime();
      }
    });
  }, [orders, filters]);
}
