import test from "node:test";
import assert from "node:assert/strict";
// Run with: pnpm test
import { forecastHallScope, homePathFor, ownNotification, ownOrderByPaymentRef, postLoginPath, recentOrdersScope } from "./access-scope";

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

test("campus administrators see no individual orders, even with a dining hall set", () => {
  assert.equal(recentOrdersScope({ id: "a1", role: "ADMIN", diningHallId: null }), null);
  assert.equal(recentOrdersScope({ id: "a1", role: "ADMIN", diningHallId: "hall-a" }), null);
});

test("each role has its own home page", () => {
  assert.equal(homePathFor("STUDENT"), "/orders");
  assert.equal(homePathFor("SUPERVISOR"), "/merchant");
  assert.equal(homePathFor("ADMIN"), "/admin");
});

test("sign-in honours a requested page only when the role may open it", () => {
  assert.equal(postLoginPath("STUDENT", "/orders?hall=x"), "/orders?hall=x");
  assert.equal(postLoginPath("STUDENT", "/merchant"), "/orders");
  assert.equal(postLoginPath("STUDENT", "/admin?hall=x"), "/orders");
  assert.equal(postLoginPath("SUPERVISOR", "/forecast"), "/forecast");
  assert.equal(postLoginPath("SUPERVISOR", "/admin"), "/merchant");
  assert.equal(postLoginPath("ADMIN", "/merchant"), "/admin");
  assert.equal(postLoginPath("ADMIN", "/"), "/");
  assert.equal(postLoginPath("ADMIN", ""), "/admin");
  assert.equal(postLoginPath("STUDENT", "//evil.example"), "/orders", "protocol-relative URLs are not local");
  assert.equal(postLoginPath("STUDENT", "/\\evil.example"), "/orders");
});

test("forecast scope: administrators see every hall or the one they filter on", () => {
  assert.equal(forecastHallScope({ id: "a1", role: "ADMIN", diningHallId: null }), "ALL");
  assert.deepEqual(forecastHallScope({ id: "a1", role: "ADMIN", diningHallId: null }, "hall-b"), ["hall-b"]);
});

test("forecast scope: staff see their own hall only, whatever the filter says", () => {
  assert.deepEqual(forecastHallScope({ id: "t1", role: "SUPERVISOR", diningHallId: "hall-a" }, "hall-b"), ["hall-a"]);
  assert.equal(forecastHallScope({ id: "t1", role: "SUPERVISOR", diningHallId: null }), null);
});

test("forecast scope: students and guests see none", () => {
  assert.equal(forecastHallScope({ id: "s1", role: "STUDENT", diningHallId: null }, "hall-a"), null);
  assert.equal(forecastHallScope(null), null);
});

test("payment-page lookups always include the owner", () => {
  assert.deepEqual(ownOrderByPaymentRef("s1", "wx_ref"), { paymentRef: "wx_ref", studentId: "s1" });
});

test("notification updates always include the owner", () => {
  assert.deepEqual(ownNotification("s1", "n1"), { id: "n1", userId: "s1" });
});
