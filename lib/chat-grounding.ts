import type { Allergen, OrderStatus } from "@/app/generated/prisma/client";
import { CAMPUS_TIME_ZONE } from "./surplus-forecast";

// Pure helpers that keep the chat assistant's tool results grounded (REQ-FUNC-019).
// No database access, so the rules can be unit-tested.

/**
 * Listing filter for excluded allergens. Same rule as the marketplace filter
 * (REQ-FUNC-009): when any allergen is excluded, foods with no recorded allergen
 * data are hidden too, because missing data is not proof that a meal is safe.
 */
export function allergenExclusionWhere(excluded: Allergen[]) {
  if (!excluded.length) return {};
  return { AND: [{ food: { allergens: { isEmpty: false } } }, { NOT: { food: { allergens: { hasSome: excluded } } } }] };
}

/** How a food's allergens are reported to the model: never an empty list that reads as "allergen-free". */
export function describeAllergens(allergens: Allergen[]): string[] | string {
  return allergens.length
    ? allergens
    : "NOT RECORDED: allergen information is missing for this meal. Do not call it allergen-free or safe for any allergy.";
}

/** Date and time on the campus clock (Asia/Shanghai), whatever the server's time zone. */
export function campusTime(instant: Date, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) {
  return instant.toLocaleString("en-US", { ...options, timeZone: CAMPUS_TIME_ZONE });
}

export function formatPickupWindow(start: Date, end: Date) {
  return `${campusTime(start)} – ${campusTime(end, { hour: "2-digit", minute: "2-digit" })} (campus time)`;
}

const minutesBetween = (from: Date, to: Date) => Math.max(0, Math.ceil((to.getTime() - from.getTime()) / 60_000));

/** Whether the pickup window is open at `now`, stated so the model does not have to compare times itself. */
export function pickupWindowState(start: Date, end: Date, now: Date): string {
  if (now < start) return `not open yet: opens in ${minutesBetween(now, start)} min`;
  if (now < end) return `open now: closes in ${minutesBetween(now, end)} min`;
  return "ended";
}

/** What each order status means for the student, in the app's own terms. */
export const ORDER_STATUS_MEANING: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Reserved but not paid yet. Pay with \"Complete payment\" on the Reserve Orders page within 10 minutes, or the hold expires.",
  RESERVED: "Paid. Show the pickup code at the dining hall counter during the pickup window.",
  PICKED_UP: "Collected. The order is complete.",
  EXPIRED: "Ended without pickup. A paid order was refunded; an unpaid one was never charged.",
  CANCELLED: "Cancelled because the dining hall withdrew the listing. A paid order was refunded in full.",
};
