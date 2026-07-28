import type { Order } from '../types/order';

// Base time anchor set to near current operational window
const NOW = new Date();
const minutesAgo = (mins: number) => new Date(NOW.getTime() - mins * 60 * 1000).toISOString();
const hoursAgo = (hrs: number) => new Date(NOW.getTime() - hrs * 60 * 60 * 1000).toISOString();

export const INITIAL_MOCK_ORDERS: Order[] = [
  {
    id: "ORD-1001",
    guestName: "John Smith",
    roomNumber: "204",
    service: "Room Service",
    quantity: 2,
    amount: 45,
    specialRequest: "Please deliver to the room before 8 PM.",
    orderTime: minutesAgo(25), // SLA Breached (>15 mins in New status!)
    status: "New",
    paymentStatus: "Paid",
    auditLog: [
      {
        id: "aud-1001-1",
        timestamp: minutesAgo(25),
        newStatus: "New",
        actor: "Guest (Mobile Web)",
        note: "Order created by guest"
      }
    ]
  },
  {
    id: "ORD-1002",
    guestName: "Sarah Johnson",
    roomNumber: "312",
    service: "Housekeeping",
    quantity: 1,
    amount: 0,
    specialRequest: "Please clean the room after 2 PM. Extra towels requested.",
    orderTime: hoursAgo(3),
    status: "In Progress",
    paymentStatus: "Pending",
    auditLog: [
      {
        id: "aud-1002-1",
        timestamp: hoursAgo(3),
        newStatus: "New",
        actor: "Guest (Mobile Web)"
      },
      {
        id: "aud-1002-2",
        timestamp: hoursAgo(2.5),
        previousStatus: "New",
        newStatus: "Acknowledged",
        actor: "Staff (Reception)",
        note: "Assigned to Housekeeping Team B"
      },
      {
        id: "aud-1002-3",
        timestamp: hoursAgo(1),
        previousStatus: "Acknowledged",
        newStatus: "In Progress",
        actor: "Staff (Housekeeping)",
        note: "Cleaning in progress"
      }
    ]
  },
  {
    id: "ORD-1003",
    guestName: "Michael Tan",
    roomNumber: "105",
    service: "Laundry",
    quantity: 3,
    amount: 25,
    specialRequest: "Express service requested. Suits dry cleaning.",
    orderTime: hoursAgo(5),
    status: "Completed",
    paymentStatus: "Paid",
    auditLog: [
      {
        id: "aud-1003-1",
        timestamp: hoursAgo(5),
        newStatus: "New",
        actor: "Guest (Mobile Web)"
      },
      {
        id: "aud-1003-2",
        timestamp: hoursAgo(4),
        previousStatus: "New",
        newStatus: "Acknowledged",
        actor: "Staff (Laundry Desk)"
      },
      {
        id: "aud-1003-3",
        timestamp: hoursAgo(3),
        previousStatus: "Acknowledged",
        newStatus: "In Progress",
        actor: "Staff (Laundry Specialist)"
      },
      {
        id: "aud-1003-4",
        timestamp: hoursAgo(1.5),
        previousStatus: "In Progress",
        newStatus: "Completed",
        actor: "Staff (Laundry Specialist)",
        note: "Delivered to room 105"
      }
    ]
  },
  {
    id: "ORD-1004",
    guestName: "Emma Wilson",
    roomNumber: "408",
    service: "Extra Bed",
    quantity: 1,
    amount: 30,
    specialRequest: "Need crib / rollaway bed for infant.",
    orderTime: minutesAgo(40),
    status: "Acknowledged",
    paymentStatus: "Pending",
    auditLog: [
      {
        id: "aud-1004-1",
        timestamp: minutesAgo(40),
        newStatus: "New",
        actor: "Guest (Mobile Web)"
      },
      {
        id: "aud-1004-2",
        timestamp: minutesAgo(20),
        previousStatus: "New",
        newStatus: "Acknowledged",
        actor: "Staff (Front Desk)",
        note: "Bed availability verified"
      }
    ]
  },
  {
    id: "ORD-1005",
    guestName: "David Lee",
    roomNumber: "201",
    service: "Spa & Massage",
    quantity: 1,
    amount: 75,
    specialRequest: "Preferred time: 7 PM. Swedish Aromatherapy.",
    orderTime: hoursAgo(2),
    status: "Cancelled",
    paymentStatus: "Failed",
    auditLog: [
      {
        id: "aud-1005-1",
        timestamp: hoursAgo(2),
        newStatus: "New",
        actor: "Guest (Mobile Web)"
      },
      {
        id: "aud-1005-2",
        timestamp: hoursAgo(1.8),
        previousStatus: "New",
        newStatus: "Cancelled",
        actor: "Staff (Spa Desk)",
        note: "Cancelled due to card payment failure"
      }
    ]
  },
  {
    id: "ORD-1006",
    guestName: "Amanda Martinez",
    roomNumber: "510",
    service: "Room Service",
    quantity: 3,
    amount: 110,
    specialRequest: "2x Wagyu Burger medium rare, 1x Sparkling Water. No onions.",
    orderTime: minutesAgo(5), // Urgent New order (<15 mins)
    status: "New",
    paymentStatus: "Paid",
    auditLog: [
      {
        id: "aud-1006-1",
        timestamp: minutesAgo(5),
        newStatus: "New",
        actor: "Guest (Mobile Web)"
      }
    ]
  },
  {
    id: "ORD-1007",
    guestName: "Robert Chen",
    roomNumber: "305",
    service: "Extra Bed",
    quantity: 2, // Exceeds room standard capacity -> requires Manager Approval!
    amount: 60,
    specialRequest: "Requesting 2 additional rollaway beds for Suite 305.",
    orderTime: minutesAgo(18),
    status: "Pending Approval",
    paymentStatus: "Pending",
    requiresApproval: true,
    approvalStatus: "Pending",
    auditLog: [
      {
        id: "aud-1007-1",
        timestamp: minutesAgo(18),
        newStatus: "Pending Approval",
        actor: "System (Rule Engine)",
        note: "Requires manager approval: Quantity (2) exceeds room 305 capacity limit"
      }
    ]
  },
  {
    id: "ORD-1008",
    guestName: "Sophia Taylor",
    roomNumber: "112",
    service: "Spa & Massage",
    quantity: 2,
    amount: 150,
    specialRequest: "Couples Deep Tissue Massage at 5 PM.",
    orderTime: hoursAgo(1),
    status: "In Progress",
    paymentStatus: "Paid",
    auditLog: [
      {
        id: "aud-1008-1",
        timestamp: hoursAgo(1),
        newStatus: "New",
        actor: "Guest (Mobile Web)"
      },
      {
        id: "aud-1008-2",
        timestamp: minutesAgo(45),
        previousStatus: "New",
        newStatus: "Acknowledged",
        actor: "Staff (Spa Reception)"
      },
      {
        id: "aud-1008-3",
        timestamp: minutesAgo(15),
        previousStatus: "Acknowledged",
        newStatus: "In Progress",
        actor: "Staff (Therapist Alex)"
      }
    ]
  }
];
