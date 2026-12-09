// HTTP smoke tests against a running application (SAD D-2, D-4, Finding 8; REQ-FUNC-027, REQ-FUNC-028).
// Start the app on the same database first, then run: pnpm test:e2e
// Environment: DATABASE_URL (fixtures), E2E_BASE_URL (default http://127.0.0.1:3000),
// and CRON_SECRET equal to the server's, for the scheduler test.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createFixture, prisma, type Fixture } from "../helpers/fixtures";

const BASE_URL = (process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const CRON_SECRET = process.env.CRON_SECRET;

let fx: Fixture;
let student1Name: string;
let student2Name: string;
let order1: { paymentRef: string; pickupCode: string | null };
let hall: { id: string; name: string };
const cookies: Record<"student1" | "student2" | "otherHallStaff" | "admin", string> = { student1: "", student2: "", otherHallStaff: "", admin: "" };

before(async () => {
  fx = await createFixture("e2e");
  hall = await fx.createHall("E2E Hall");
  const otherHall = await fx.createHall("E2E Other Hall");
  const student1 = await fx.createUser("E2E Student One", "STUDENT");
  const student2 = await fx.createUser("E2E Student Two", "STUDENT");
  const otherHallStaff = await fx.createUser("E2E Other Staff", "SUPERVISOR", otherHall.id);
  const admin = await fx.createUser("E2E Campus Admin", "ADMIN");
  student1Name = student1.name!;
  student2Name = student2.name!;
  const food = await fx.createFood("E2E Meal");
  const listing = await fx.createListing(hall.id, food.id);
  order1 = await fx.createOrder(listing, student1.id, "RESERVED");
  await fx.createOrder(listing, student2.id, "RESERVED");
  cookies.student1 = await fx.sessionCookie(student1.id);
  cookies.student2 = await fx.sessionCookie(student2.id);
  cookies.otherHallStaff = await fx.sessionCookie(otherHallStaff.id);
  cookies.admin = await fx.sessionCookie(admin.id);
});

after(async () => {
  await fx.cleanup();
  await prisma.$disconnect();
});

const page = (path: string, cookie?: string) =>
  fetch(`${BASE_URL}${path}`, { headers: cookie ? { cookie } : {}, redirect: "manual" });

test("a guest's overview shows no student's orders (D-2)", async () => {
  const response = await page("/");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(!html.includes(student1Name) && !html.includes(student2Name));
});

test("a student's overview shows their own orders but not another student's (D-2)", async () => {
  const html = await (await page("/", cookies.student1)).text();
  assert.ok(html.includes(student1Name));
  assert.ok(!html.includes(student2Name));
});

test("staff of another dining hall do not see this hall's orders (D-2)", async () => {
  const html = await (await page("/", cookies.otherHallStaff)).text();
  assert.ok(!html.includes(student1Name) && !html.includes(student2Name));
});

test("the campus administrator's overview shows no student's orders (D-2)", async () => {
  const html = await (await page("/", cookies.admin)).text();
  assert.ok(!html.includes(student1Name) && !html.includes(student2Name));
});

const location = async (path: string, cookie?: string) => (await page(path, cookie)).headers.get("location") ?? "";

test("the campus dashboard sends guests to the login page and other roles to their own home (REQ-FUNC-028)", async () => {
  assert.match(await location("/admin"), /\/login/);
  assert.match(await location("/admin", cookies.student1), /\/orders$/);
  assert.match(await location("/admin", cookies.otherHallStaff), /\/merchant$/);
});

test("the campus administrator sees every dining hall and can filter by one (REQ-FUNC-028)", async () => {
  const all = await page("/admin", cookies.admin);
  assert.equal(all.status, 200);
  assert.match(await all.text(), /Showing all \d+ dining halls/);
  const one = await page(`/admin?hall=${hall.id}`, cookies.admin);
  assert.equal(one.status, 200);
  assert.ok((await one.text()).includes(`Showing ${hall.name}`));
  assert.match(await location("/admin?hall=not-a-dining-hall", cookies.admin), /\/admin$/);
});

test("the forecast page and its production log are for dining hall staff only (REQ-FUNC-027)", async () => {
  assert.equal((await page("/forecast", cookies.otherHallStaff)).status, 200);
  assert.match(await location("/forecast", cookies.admin), /\/admin$/);
  assert.match(await location("/forecast", cookies.student1), /\/orders$/);
});

test("the payment page sends visitors who are not signed in to the login page (D-4)", async () => {
  const response = await page(`/pay/${order1.paymentRef}`);
  assert.ok([303, 307, 308].includes(response.status), `status ${response.status}`);
  assert.match(response.headers.get("location") ?? "", /\/login/);
});

test("another student gets 404 for an order that is not theirs, without its pickup code (D-4)", async () => {
  const response = await page(`/pay/${order1.paymentRef}`, cookies.student2);
  assert.equal(response.status, 404);
  assert.ok(!(await response.text()).includes(order1.pickupCode!));
});

test("the owner sees the order and its pickup code (D-4)", async () => {
  const response = await page(`/pay/${order1.paymentRef}`, cookies.student1);
  assert.equal(response.status, 200);
  assert.ok((await response.text()).includes(order1.pickupCode!));
});

test("the scheduler endpoint rejects GET and requests without the secret (Finding 8)", async () => {
  const url = `${BASE_URL}/api/scheduler/tick`;
  assert.equal((await fetch(url)).status, 405);
  assert.equal((await fetch(url, { method: "POST" })).status, 401);
  assert.equal((await fetch(url, { method: "POST", headers: { "x-cron-secret": "wrong-secret" } })).status, 401);
});

test("the scheduler endpoint runs a tick when the secret matches (Finding 8)", { skip: !CRON_SECRET && "CRON_SECRET is not set" }, async () => {
  const response = await fetch(`${BASE_URL}/api/scheduler/tick`, { method: "POST", headers: { "x-cron-secret": CRON_SECRET! } });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).success, true);
});

// Regression tests from the surplus engine bug hunt (2026-12-09).
test("B2 /forecast ignores an error code that is not one of its messages (no 500)", async () => {
  const staff = await fx.createUser("E2E Forecast Staff", "SUPERVISOR", hall.id);
  const cookie = await fx.sessionCookie(staff.id);
  for (const name of ["__proto__", "constructor", "toString", "hasOwnProperty", "valueOf"]) {
    const response = await fetch(`${BASE_URL}/forecast?error=${name}`, { headers: { cookie }, redirect: "manual" });
    assert.equal(response.status, 200, name);
  }
});
