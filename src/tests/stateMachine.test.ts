import { expect, test, describe } from "bun:test";
import { canTransition, getNextAvailableStatuses, transitionOrder } from "../lib/orderStateMachine";
import type { Order } from "../types/order";

describe("Order Lifecycle State Machine", () => {
  const mockOrder: Order = {
    id: "TEST-001",
    guestName: "Alice Wonderland",
    roomNumber: "101",
    service: "Room Service",
    quantity: 1,
    amount: 50,
    specialRequest: "",
    orderTime: new Date().toISOString(),
    status: "New",
    paymentStatus: "Paid",
    auditLog: []
  };

  test("should allow valid progression: New -> Acknowledged -> In Progress -> Completed", () => {
    expect(canTransition("New", "Acknowledged")).toBe(true);
    expect(canTransition("Acknowledged", "In Progress")).toBe(true);
    expect(canTransition("In Progress", "Completed")).toBe(true);
  });

  test("should allow cancellation from non-terminal states", () => {
    expect(canTransition("New", "Cancelled")).toBe(true);
    expect(canTransition("Acknowledged", "Cancelled")).toBe(true);
    expect(canTransition("In Progress", "Cancelled")).toBe(true);
    expect(canTransition("Pending Approval", "Cancelled")).toBe(true);
  });

  test("should forbid invalid transitions", () => {
    expect(canTransition("New", "Completed")).toBe(false);
    expect(canTransition("Completed", "In Progress")).toBe(false);
    expect(canTransition("Cancelled", "Acknowledged")).toBe(false);
    expect(canTransition("Completed", "Cancelled")).toBe(false);
  });

  test("should return correct next available statuses", () => {
    expect(getNextAvailableStatuses("New")).toEqual(["Acknowledged", "Cancelled"]);
    expect(getNextAvailableStatuses("Completed")).toEqual([]);
  });

  test("transitionOrder should mutate status and append audit log", () => {
    const updated = transitionOrder(mockOrder, "Acknowledged", "Staff Member", "Order received");
    expect(updated.status).toBe("Acknowledged");
    expect(updated.auditLog.length).toBe(1);
    expect(updated.auditLog[0].newStatus).toBe("Acknowledged");
    expect(updated.auditLog[0].previousStatus).toBe("New");
    expect(updated.auditLog[0].actor).toBe("Staff Member");
  });

  test("transitionOrder should throw error on forbidden move", () => {
    expect(() => transitionOrder(mockOrder, "Completed")).toThrow();
  });
});
