import { useState, useEffect } from 'react';
import { useCreateOrder } from './useOrders';
import { playNotificationChime } from '../lib/chime';
import type { ToastMessage } from '../components/common/Toast';

export function useOrderSimulator() {
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const createOrderMutation = useCreateOrder();

  useEffect(() => {
    const interval = setInterval(async () => {
      // Avoid creating orders if there's currently an error simulated (avoids spamming console errors)
      const isSimulatingErrors = localStorage.getItem('cmpnion_simulated_error_active') === 'true';
      if (isSimulatingErrors) return;

      const names = ['Liam Rivera', 'Sophia Hansen', 'Emma Chen', 'Oliver Watson', 'Mia Smith', 'Noah Martinez'];
      const rooms = ['104', '208', '302', '411', '505'];
      const services = [
        { name: 'Room Service', amount: 45, requiresApproval: false },
        { name: 'Housekeeping', amount: 0, requiresApproval: false },
        { name: 'Laundry', amount: 25, requiresApproval: false },
        { name: 'Spa & Massage', amount: 150, requiresApproval: false },
        { name: 'Extra Bed', amount: 60, requiresApproval: true }
      ];
      
      const randomName = names[Math.floor(Math.random() * names.length)];
      const randomRoom = rooms[Math.floor(Math.random() * rooms.length)];
      const randomService = services[Math.floor(Math.random() * services.length)];
      const isExtraBed = randomService.name === 'Extra Bed';
      const quantity = isExtraBed ? 2 : 1;
      const amount = randomService.amount * quantity;
      
      try {
        const newOrder = await createOrderMutation.mutateAsync({
          guestName: randomName,
          roomNumber: randomRoom,
          service: randomService.name as any,
          amount,
          quantity,
          status: randomService.requiresApproval ? 'Pending Approval' : 'New',
          paymentStatus: 'Pending',
          requiresApproval: randomService.requiresApproval,
          specialRequest: ''
        });
        
        const newToast: ToastMessage = {
          id: `toast-${Date.now()}`,
          orderId: newOrder.id,
          guestName: randomName,
          roomNumber: randomRoom,
          service: randomService.name
        };
        
        setToasts((prev) => [newToast, ...prev].slice(0, 3));
        
        if (audioEnabled) {
          playNotificationChime();
        }
      } catch (err) {
        console.warn('Simulation order creation failed:', err);
      }
    }, 45000);

    return () => clearInterval(interval);
  }, [audioEnabled, createOrderMutation]);

  return {
    toasts,
    setToasts,
    audioEnabled,
    setAudioEnabled
  };
}
