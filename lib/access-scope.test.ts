import test from "node:test";
import assert from "node:assert/strict";
// Run with: pnpm test
import { ownNotification, ownOrderByPaymentRef, recentOrdersScope } from "./access-scope";

test("guests get no order scope, so the overview lists no individual orders", () => {
  assert.equal(recentOrdersScope(null), null);
});

test("students are scoped to their own orders", () => {
  assert.deepEqual(recentOrdersScope({ id: "s1", role: "STUDENT", diningHallId: null }), { studentId: "s1" });
});

test("a student's dining hall, if any, does not widen the scope", () => {
  assert.deepEqual(recentOrdersScope({ id: "s1", role: "STUDENT", diningHallId: "hall-a" }), { studentId: "s1" });
});

test("staff members are scoped to their own dining hall", () => {
  assert.deepEqual(recentOrdersScope({ id: "t1", role: "SUPERVISOR", diningHallId: "hall-a" }), {
    listing: { is: { diningHallId: "hall-a" } },
  });
});

test("staff members without a dining hall see no orders", () => {
  assert.equal(recentOrdersScope({ id: "t1", role: "SUPERVISOR", diningHallId: null }), null);
});

test("payment-page lookups always include the owner", () => {
  assert.deepEqual(ownOrderByPaymentRef("s1", "wx_ref"), { paymentRef: "wx_ref", studentId: "s1" });
});

test("notification updates always include the owner", () => {
  assert.deepEqual(ownNotification("s1", "n1"), { id: "n1", userId: "s1" });
});
