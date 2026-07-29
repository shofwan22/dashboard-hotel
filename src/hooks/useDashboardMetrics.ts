import { useMemo } from 'react';
import type { Order, DashboardMetrics, ServiceMetrics, ServiceType } from '../types/order';
import { countSlaBreaches } from '../lib/slaUtils';

export function useDashboardMetrics(orders: Order[] = []): DashboardMetrics {
  return useMemo(() => {
    if (!orders || orders.length === 0) {
      return {
        activeGuests: 0,
        pendingOrders: 0,
        revenueToday: 0,
        completedOrders: 0,
        averageOrderValue: 0,
        slaBreachedCount: 0,
        failedPaymentCount: 0,
        topServices: []
      };
    }

    // Unique active guests (unique room numbers with active non-cancelled orders)
    const activeRooms = new Set(
      orders.filter((o) => o.status !== 'Cancelled').map((o) => o.roomNumber)
    );
    const activeGuests = activeRooms.size;

    // Pending orders: New, Acknowledged, In Progress, Pending Approval
    const pendingOrders = orders.filter((o) =>
      ['New', 'Acknowledged', 'In Progress', 'Pending Approval'].includes(o.status)
    ).length;

    // Completed orders count
    const completedOrders = orders.filter((o) => o.status === 'Completed').length;

    // Total revenue from Paid orders (or completed orders)
    const paidOrders = orders.filter((o) => o.paymentStatus === 'Paid');
    const revenueToday = paidOrders.reduce((sum, o) => sum + o.amount, 0);

    // Average Order Value (AOV) across paid/completed orders
    const averageOrderValue = paidOrders.length > 0 ? revenueToday / paidOrders.length : 0;

    // SLA Breached count (>15 mins in 'New' status)
    const slaBreachedCount = countSlaBreaches(orders);

    // Failed payment count
    const failedPaymentCount = orders.filter((o) => o.paymentStatus === 'Failed').length;

    // Top Selling Services calculation
    const serviceMap: Record<ServiceType, { count: number; revenue: number }> = {
      'Room Service': { count: 0, revenue: 0 },
      Housekeeping: { count: 0, revenue: 0 },
      Laundry: { count: 0, revenue: 0 },
      'Extra Bed': { count: 0, revenue: 0 },
      'Spa & Massage': { count: 0, revenue: 0 }
    };

    let totalServiceOrders = 0;
    orders.forEach((o) => {
      if (serviceMap[o.service]) {
        serviceMap[o.service].count += o.quantity;
        serviceMap[o.service].revenue += o.amount;
        totalServiceOrders += o.quantity;
      }
    });

    const topServices: ServiceMetrics[] = (Object.keys(serviceMap) as ServiceType[])
      .map((service) => ({
        service,
        count: serviceMap[service].count,
        revenue: serviceMap[service].revenue,
        percentage:
          totalServiceOrders > 0
            ? Math.round((serviceMap[service].count / totalServiceOrders) * 100)
            : 0
      }))
      .sort((a, b) => b.count - a.count);

    return {
      activeGuests,
      pendingOrders,
      revenueToday,
      completedOrders,
      averageOrderValue,
      slaBreachedCount,
      failedPaymentCount,
      topServices
    };
  }, [orders]);
}
