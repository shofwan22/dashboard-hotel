import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Order, OrderStatus } from '../types/order';
import {
  fetchOrders,
  fetchOrderById,
  updateOrderStatus,
  approveOrder,
  createOrder,
  resetMockData,
  isErrorSimulationActive,
  setErrorSimulationActive
} from '../services/api';
import { useState } from 'react';

export const ORDERS_QUERY_KEY = ['orders'];

/**
 * Hook: Fetch guest orders with automatic background refetching
 */
export function useOrders() {
  return useQuery<Order[], Error>({
    queryKey: ORDERS_QUERY_KEY,
    queryFn: fetchOrders,
    staleTime: 1000 * 10, // 10 seconds stale time
    refetchInterval: 1000 * 30 // Refetch every 30 seconds to keep SLA timers fresh
  });
}

/**
 * Hook: Fetch single order by ID
 */
export function useOrderDetails(id?: string) {
  return useQuery<Order | null, Error>({
    queryKey: ['order', id],
    queryFn: () => (id ? fetchOrderById(id) : Promise.resolve(null)),
    enabled: !!id
  });
}

/**
 * Hook: Mutate order status with Optimistic UI updates and error rollback!
 */
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      newStatus,
      note,
      actor
    }: {
      id: string;
      newStatus: OrderStatus;
      note?: string;
      actor?: string;
    }) => updateOrderStatus(id, newStatus, note, actor),

    // Optimistic Update Callback
    onMutate: async ({ id, newStatus, note, actor }) => {
      // Cancel any outgoing refetches to prevent overwriting optimistic update
      await queryClient.cancelQueries({ queryKey: ORDERS_QUERY_KEY });

      // Snapshot previous state
      const previousOrders = queryClient.getQueryData<Order[]>(ORDERS_QUERY_KEY);

      // Optimistically update query cache
      if (previousOrders) {
        queryClient.setQueryData<Order[]>(
          ORDERS_QUERY_KEY,
          previousOrders.map((o) => {
            if (o.id === id) {
              const nowIso = new Date().toISOString();
              return {
                ...o,
                status: newStatus,
                auditLog: [
                  {
                    id: `temp-${Date.now()}`,
                    timestamp: nowIso,
                    previousStatus: o.status,
                    newStatus,
                    actor: actor || 'Staff (Optimistic)',
                    note
                  },
                  ...(o.auditLog || [])
                ]
              };
            }
            return o;
          })
        );
      }

      return { previousOrders };
    },

    // Rollback snapshot if mutation fails
    onError: (_err, _variables, context) => {
      if (context?.previousOrders) {
        queryClient.setQueryData(ORDERS_QUERY_KEY, context.previousOrders);
      }
    },

    // Invalidate queries on completion to synchronize with source of truth
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
    }
  });
}

/**
 * Hook: Approve or Reject Extra Bed request
 */
export function useApproveOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      approved,
      note,
      actor
    }: {
      id: string;
      approved: boolean;
      note?: string;
      actor?: string;
    }) => approveOrder(id, approved, note, actor),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
    }
  });
}

/**
 * Hook: Create new guest order
 */
export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newOrderInput: Omit<Order, 'id' | 'orderTime' | 'auditLog'>) =>
      createOrder(newOrderInput),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
    }
  });
}

/**
 * Hook: Reset mock data
 */
export function useResetMockData() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resetMockData,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
    }
  });
}

/**
 * Hook: Toggle simulated API error mode
 */
export function useErrorSimulation() {
  const [isError, setIsError] = useState(isErrorSimulationActive());

  const toggle = (active?: boolean) => {
    const nextState = active !== undefined ? active : !isError;
    setErrorSimulationActive(nextState);
    setIsError(nextState);
  };

  return { isErrorSimulated: isError, toggleErrorSimulation: toggle };
}
