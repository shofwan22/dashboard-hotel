import { expect, test, describe } from "bun:test";
import { isSlaBreached, getElapsedMinutes, countSlaBreaches } from "../lib/slaUtils";
import type { Order } from "../types/order";

describe("SLA Calculation Engine", () => {
  const now = new Date("2026-07-28T20:00:00Z");

  test("should identify order in New status older than 15 minutes as SLA breached", () => {
    const orderTime20MinsAgo = new Date("2026-07-28T19:40:00Z").toISOString();
    expect(getElapsedMinutes(orderTime20MinsAgo, now)).toBe(20);
    expect(isSlaBreached(orderTime20MinsAgo, "New", now)).toBe(true);
  });

  test("should NOT flag order in New status under 15 minutes as SLA breached", () => {
    const orderTime10MinsAgo = new Date("2026-07-28T19:50:00Z").toISOString();
    expect(getElapsedMinutes(orderTime10MinsAgo, now)).toBe(10);
    expect(isSlaBreached(orderTime10MinsAgo, "New", now)).toBe(false);
  });

  test("should NOT flag non-New orders as SLA breached even if >15 mins old", () => {
    const orderTime30MinsAgo = new Date("2026-07-28T19:30:00Z").toISOString();
    expect(isSlaBreached(orderTime30MinsAgo, "Acknowledged", now)).toBe(false);
    expect(isSlaBreached(orderTime30MinsAgo, "In Progress", now)).toBe(false);
    expect(isSlaBreached(orderTime30MinsAgo, "Completed", now)).toBe(false);
  });

  test("countSlaBreaches should correctly aggregate breached orders count", () => {
    const orders: Order[] = [
      {
        id: "1",
        guestName: "Guest A",
        roomNumber: "101",
        service: "Room Service",
        quantity: 1,
        amount: 20,
        specialRequest: "",
        orderTime: new Date("2026-07-28T19:30:00Z").toISOString(),
        status: "New",
        paymentStatus: "Paid",
        auditLog: []
      },
      {
        id: "2",
        guestName: "Guest B",
        roomNumber: "102",
        service: "Housekeeping",
        quantity: 1,
        amount: 0,
        specialRequest: "",
        orderTime: new Date("2026-07-28T19:55:00Z").toISOString(),
        status: "New",
        paymentStatus: "Pending",
        auditLog: []
      },
      {
        id: "3",
        guestName: "Guest C",
        roomNumber: "103",
        service: "Laundry",
        quantity: 1,
        amount: 15,
        specialRequest: "",
        orderTime: new Date("2026-07-28T19:20:00Z").toISOString(),
        status: "Acknowledged",
        paymentStatus: "Paid",
        auditLog: []
      }
    ];

    expect(countSlaBreaches(orders, now)).toBe(1);
  });
});
