import type { Prisma, Role } from "@/app/generated/prisma/client";

// Which orders and notifications a caller may see or change. These are pure
// functions that return Prisma filters, so the rules can be unit-tested without
// a database, and every page and action applies exactly the same scope.

export type Caller = { id: string; role: Role; diningHallId: string | null } | null;

/** Each role's own workspace: where sign-in lands and where a wrong-role request is sent (REQ-FUNC-003). */
export const HOME_PATH: Record<Role, string> = { STUDENT: "/orders", SUPERVISOR: "/merchant", ADMIN: "/admin" };
export const homePathFor = (role: Role) => HOME_PATH[role];

/** Pages reserved for one role. Every other page is open to every signed-in user. */
export const ROLE_ONLY_PATHS: Readonly<Record<string, Role>> = {
  "/merchant": "SUPERVISOR",
  "/impact": "SUPERVISOR",
  "/forecast": "SUPERVISOR",
  "/admin": "ADMIN",
};

/** Where sign-in sends the user: the requested local page if their role may open it, else their home. */
export function postLoginPath(role: Role, requested: string): string {
  // Browsers drop tabs and line breaks inside a URL, so "/<TAB>/host" becomes "//host": reject control characters.
  const isLocal = requested.startsWith("/") && !requested.startsWith("//") && !requested.startsWith("/\\") && !/[\u0000-\u001F\u007F]/.test(requested);
  if (!isLocal) return homePathFor(role);
  const owner = ROLE_ONLY_PATHS[requested.split(/[?#]/)[0]];
  return owner && owner !== role ? homePathFor(role) : requested;
}

/**
 * Orders the overview page may list for the caller.
 * - Guests: none. They see aggregate figures only (REQ-FUNC-005 AC3).
 * - Students: only their own orders.
 * - Staff members: the orders of their own dining hall; none without a dining hall.
 * - Campus administrators: none. They see campus-wide aggregates (REQ-FUNC-028 AC6).
 */
export function recentOrdersScope(caller: Caller): Prisma.OrderWhereInput | null {
  if (!caller) return null;
  if (caller.role === "STUDENT") return { studentId: caller.id };
  if (caller.role === "ADMIN" || !caller.diningHallId) return null;
  return { listing: { is: { diningHallId: caller.diningHallId } } };
}

/**
 * Dining halls whose production logs and surplus forecasts the caller may see
 * (REQ-FUNC-021, 027, 028). "ALL" means every hall.
 * - Campus administrators: every hall, or the one hall they filter on.
 * - Staff members: their own hall only; a filter naming another hall is ignored.
 * - Students and guests: none.
 */
export function forecastHallScope(caller: Caller, requestedHallId?: string | null): "ALL" | string[] | null {
  if (!caller) return null;
  if (caller.role === "ADMIN") return requestedHallId ? [requestedHallId] : "ALL";
  if (caller.role === "SUPERVISOR" && caller.diningHallId) return [caller.diningHallId];
  return null;
}

/** The caller's own order with this payment reference (REQ-FUNC-013 AC4). */
export function ownOrderByPaymentRef(userId: string, paymentRef: string): Prisma.OrderWhereInput {
  return { paymentRef, studentId: userId };
}

/** The caller's own notification with this ID (REQ-FUNC-017 AC5). */
export function ownNotification(userId: string, notificationId: string): Prisma.NotificationWhereInput {
  return { id: notificationId, userId };
}
