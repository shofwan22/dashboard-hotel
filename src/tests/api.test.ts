import { expect, test, describe, beforeEach } from 'bun:test';
import {
  fetchOrders,
  updateOrderStatus,
  setErrorSimulationActive,
  isErrorSimulationActive,
  resetMockData
} from '../services/api';

describe('Simulated Async API & Error Toggle', () => {
  beforeEach(async () => {
    setErrorSimulationActive(false);
    await resetMockData();
  });

  test('fetchOrders should return initial mock seed dataset', async () => {
    const orders = await fetchOrders();
    expect(orders.length).toBeGreaterThanOrEqual(5);
    expect(orders[0].id).toBe('ORD-1001');
  });

  test('updateOrderStatus should mutate status and persist in LocalStorage', async () => {
    const updated = await updateOrderStatus('ORD-1001', 'Acknowledged', 'Desk acknowledge');
    expect(updated.status).toBe('Acknowledged');

    const freshList = await fetchOrders();
    const fetched = freshList.find((o) => o.id === 'ORD-1001');
    expect(fetched?.status).toBe('Acknowledged');
  });

  test('setErrorSimulationActive should toggle error mode and throw error on fetch', async () => {
    setErrorSimulationActive(true);
    expect(isErrorSimulationActive()).toBe(true);

    expect(fetchOrders()).rejects.toThrow('Simulated API failure');
  });
});
