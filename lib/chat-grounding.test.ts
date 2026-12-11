import test from "node:test";
import assert from "node:assert/strict";
import {
  describeAllergens,
  formatPickupWindow,
  ORDER_STATUS_MEANING,
  pickupWindowState,
} from "./chat-grounding";

test("an empty allergen list is reported as the catalog recording none (SRS 2.0)", () => {
  assert.deepEqual(describeAllergens(["MILK", "EGGS"]), ["MILK", "EGGS"]);
  assert.equal(describeAllergens([]), "none of the supported allergens listed in the catalog");
});

test("pickup windows are shown on the campus clock", () => {
  // 10:00-10:30 UTC is 18:00-18:30 in Asia/Shanghai.
  const text = formatPickupWindow(new Date("2026-12-09T10:00:00Z"), new Date("2026-12-09T10:30:00Z"));
  assert.match(text, /06:00 PM/);
  assert.match(text, /06:30 PM/);
  assert.match(text, /campus time/);
});

test("pickup window state before, during, and after the window", () => {
  const start = new Date("2026-12-09T10:00:00Z");
  const end = new Date("2026-12-09T10:30:00Z");
  assert.equal(pickupWindowState(start, end, new Date("2026-12-09T09:45:00Z")), "not open yet: opens in 15 min");
  assert.equal(pickupWindowState(start, end, new Date("2026-12-09T10:20:00Z")), "open now: closes in 10 min");
  assert.equal(pickupWindowState(start, end, new Date("2026-12-09T10:30:00Z")), "ended");
});

test("every order status has a meaning and none mentions a cancel control", () => {
  for (const status of ["PENDING_PAYMENT", "RESERVED", "PICKED_UP", "EXPIRED", "CANCELLED"] as const) {
    assert.ok(ORDER_STATUS_MEANING[status].length > 0);
    assert.doesNotMatch(ORDER_STATUS_MEANING[status], /cancel button|cancel it/i);
  }
});
