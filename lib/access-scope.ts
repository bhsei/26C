import type { Prisma, Role } from "@/app/generated/prisma/client";

// Which orders and notifications a caller may see or change. These are pure
// functions that return Prisma filters, so the rules can be unit-tested without
// a database, and every page and action applies exactly the same scope.

export type Caller = { id: string; role: Role; diningHallId: string | null } | null;

/**
 * Orders the overview page may list for the caller.
 * - Guests: none. They see aggregate figures only (REQ-FUNC-005 AC3).
 * - Students: only their own orders.
 * - Staff members: the orders of their own dining hall; none without a dining hall.
 */
export function recentOrdersScope(caller: Caller): Prisma.OrderWhereInput | null {
  if (!caller) return null;
  if (caller.role === "STUDENT") return { studentId: caller.id };
  if (!caller.diningHallId) return null;
  return { listing: { is: { diningHallId: caller.diningHallId } } };
}

/** The caller's own order with this payment reference (REQ-FUNC-013 AC4). */
export function ownOrderByPaymentRef(userId: string, paymentRef: string): Prisma.OrderWhereInput {
  return { paymentRef, studentId: userId };
}

/** The caller's own notification with this ID (REQ-FUNC-017 AC5). */
export function ownNotification(userId: string, notificationId: string): Prisma.NotificationWhereInput {
  return { id: notificationId, userId };
}
