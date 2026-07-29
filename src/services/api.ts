import type { Order, OrderStatus } from '../types/order';
import { INITIAL_MOCK_ORDERS } from '../mock/mockOrders';
import { transitionOrder } from '../lib/orderStateMachine';

const STORAGE_KEY = 'cmpnion_dashboard_orders_v1';
const ERROR_SIMULATION_KEY = 'cmpnion_simulated_error_active';

// Fallback in-memory store for environments where localStorage is unavailable (e.g., test runner)
let inMemoryStore: Order[] | null = null;
let inMemoryErrorSimulated = false;

function isLocalStorageAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

// Helper to load orders from LocalStorage or in-memory fallback
function loadOrdersFromStorage(): Order[] {
  if (isLocalStorageAvailable()) {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_ORDERS));
        return INITIAL_MOCK_ORDERS;
      }
      return JSON.parse(data);
    } catch (err) {
      console.error('Failed to load orders from storage, falling back to seed:', err);
    }
  }
  if (!inMemoryStore) {
    inMemoryStore = [...INITIAL_MOCK_ORDERS];
  }
  return inMemoryStore;
}

// Helper to save orders to LocalStorage or in-memory fallback
function saveOrdersToStorage(orders: Order[]): void {
  inMemoryStore = orders;
  if (isLocalStorageAvailable()) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch (err) {
      console.error('Failed to save orders to storage:', err);
    }
  }
}

// Simulated network delay helper
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Error Simulation Mode state management
export function isErrorSimulationActive(): boolean {
  if (isLocalStorageAvailable()) {
    return localStorage.getItem(ERROR_SIMULATION_KEY) === 'true';
  }
  return inMemoryErrorSimulated;
}

export function setErrorSimulationActive(active: boolean): void {
  inMemoryErrorSimulated = active;
  if (isLocalStorageAvailable()) {
    localStorage.setItem(ERROR_SIMULATION_KEY, active ? 'true' : 'false');
  }
}

/**
 * API Endpoint: Fetch all guest orders
 */
export async function fetchOrders(): Promise<Order[]> {
  await delay(450); // Simulate network latency
  if (isErrorSimulationActive()) {
    throw new Error('Simulated API failure: Unable to fetch guest orders from room service gateway.');
  }
  return loadOrdersFromStorage();
}

/**
 * API Endpoint: Fetch single order by ID
 */
export async function fetchOrderById(id: string): Promise<Order | null> {
  await delay(300);
  if (isErrorSimulationActive()) {
    throw new Error(`Simulated API failure: Unable to fetch order details for ${id}.`);
  }
  const orders = loadOrdersFromStorage();
  return orders.find((o) => o.id === id) || null;
}

/**
 * API Endpoint: Update order status (Enforces state machine & appends audit log)
 */
export async function updateOrderStatus(
  id: string,
  newStatus: OrderStatus,
  note?: string,
  actor: string = 'Staff'
): Promise<Order> {
  await delay(400);
  if (isErrorSimulationActive()) {
    throw new Error(`Simulated API failure: Failed to transition order ${id} to '${newStatus}'.`);
  }

  const orders = loadOrdersFromStorage();
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) {
    throw new Error(`Order ${id} not found.`);
  }

  const currentOrder = orders[index];
  const updatedOrder = transitionOrder(currentOrder, newStatus, actor, note);
  orders[index] = updatedOrder;
  saveOrdersToStorage(orders);

  return updatedOrder;
}

/**
 * API Endpoint: Resolve approval flow (Approve or Reject Extra Bed request)
 */
export async function approveOrder(
  id: string,
  approved: boolean,
  note?: string,
  actor: string = 'Hotel Manager'
): Promise<Order> {
  const targetStatus: OrderStatus = approved ? 'Acknowledged' : 'Cancelled';
  const approvalNote = note || (approved ? 'Manager approved capacity override' : 'Manager rejected capacity override');
  return updateOrderStatus(id, targetStatus, approvalNote, actor);
}

/**
 * API Endpoint: Create a new guest service order
 */
export async function createOrder(
  newOrderInput: Omit<Order, 'id' | 'orderTime' | 'auditLog'>
): Promise<Order> {
  await delay(500);
  if (isErrorSimulationActive()) {
    throw new Error('Simulated API failure: Order creation request rejected by service worker.');
  }

  const orders = loadOrdersFromStorage();
  const numericIds = orders
    .map((o) => parseInt(o.id.replace('ORD-', ''), 10))
    .filter((n) => !isNaN(n));
  const maxId = numericIds.length > 0 ? Math.max(...numericIds) : 1000;
  const nextNumber = maxId + 1;
  const nowIso = new Date().toISOString();

  const createdOrder: Order = {
    ...newOrderInput,
    id: `ORD-${nextNumber}`,
    orderTime: nowIso,
    status: newOrderInput.status || (newOrderInput.requiresApproval ? 'Pending Approval' : 'New'),
    auditLog: [
      {
        id: `aud-${Date.now()}`,
        timestamp: nowIso,
        newStatus: newOrderInput.requiresApproval ? 'Pending Approval' : 'New',
        actor: 'Guest (Digital App)',
        note: 'New order placed'
      }
    ]
  };

  const updatedOrders = [createdOrder, ...orders];
  saveOrdersToStorage(updatedOrders);
  return createdOrder;
}

/**
 * Helper: Reset storage back to initial mock seed
 */
export async function resetMockData(): Promise<Order[]> {
  await delay(200);
  inMemoryStore = [...INITIAL_MOCK_ORDERS];
  if (isLocalStorageAvailable()) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_ORDERS));
  }
  return INITIAL_MOCK_ORDERS;
}

/**
 * Helper: Simulate real-time new incoming order
 */
export async function simulateIncomingOrder(): Promise<Order> {
  const guests = [
    { name: 'Jessica Alba', room: '412', service: 'Room Service' as const, qty: 2, amt: 65, req: '2x Club Sandwich, 1x Iced Tea' },
    { name: 'Daniel Craig', room: '601', service: 'Spa & Massage' as const, qty: 1, amt: 120, req: 'Balinese Deep Tissue Massage at 6 PM' },
    { name: 'Elena Rostova', room: '208', service: 'Laundry' as const, qty: 4, amt: 35, req: 'Express pressing for evening gown' },
    { name: 'Klaus Webber', room: '104', service: 'Housekeeping' as const, qty: 1, amt: 0, req: 'Extra feather pillows requested' }
  ];

  const pick = guests[Math.floor(Math.random() * guests.length)];
  return createOrder({
    guestName: pick.name,
    roomNumber: pick.room,
    service: pick.service,
    quantity: pick.qty,
    amount: pick.amt,
    specialRequest: pick.req,
    status: 'New',
    paymentStatus: Math.random() > 0.3 ? 'Paid' : 'Pending'
  });
}
