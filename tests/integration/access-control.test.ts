// Ownership and scoping rules against a real database (SAD D-2, D-3, D-4).
// Run with: pnpm test:integration (needs DATABASE_URL and a migrated database)
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createFixture, prisma, type Fixture } from "../helpers/fixtures";
import { ownOrderByPaymentRef, recentOrdersScope } from "../../lib/access-scope";
import { markNotificationAsReadFor } from "../../lib/notifications";

let fx: Fixture;
let hallA: { id: string };
let staffA: Awaited<ReturnType<Fixture["createUser"]>>;
let staffB: Awaited<ReturnType<Fixture["createUser"]>>;
let student1: Awaited<ReturnType<Fixture["createUser"]>>;
let student2: Awaited<ReturnType<Fixture["createUser"]>>;
let order1: Awaited<ReturnType<Fixture["createOrder"]>>;
let order2: Awaited<ReturnType<Fixture["createOrder"]>>;

before(async () => {
  fx = await createFixture("access");
  hallA = await fx.createHall("Hall A");
  const hallB = await fx.createHall("Hall B");
  staffA = await fx.createUser("Staff A", "SUPERVISOR", hallA.id);
  staffB = await fx.createUser("Staff B", "SUPERVISOR", hallB.id);
  student1 = await fx.createUser("Student One", "STUDENT");
  student2 = await fx.createUser("Student Two", "STUDENT");
  const food = await fx.createFood("Access Meal");
  const listing = await fx.createListing(hallA.id, food.id);
  order1 = await fx.createOrder(listing, student1.id, "RESERVED");
  order2 = await fx.createOrder(listing, student2.id, "RESERVED");
});

after(async () => {
  await fx.cleanup();
  await prisma.$disconnect();
});

async function visibleFixtureOrders(scope: ReturnType<typeof recentOrdersScope>) {
  if (!scope) return [];
  const orders = await prisma.order.findMany({ where: { AND: [scope, { id: { in: [order1.id, order2.id] } }] } });
  return orders.map((order) => order.id).sort();
}

test("a guest's overview lists no individual orders (D-2)", async () => {
  assert.deepEqual(await visibleFixtureOrders(recentOrdersScope(null)), []);
});

test("a student's overview lists only their own orders (D-2)", async () => {
  assert.deepEqual(await visibleFixtureOrders(recentOrdersScope(student1)), [order1.id]);
  assert.deepEqual(await visibleFixtureOrders(recentOrdersScope(student2)), [order2.id]);
});

test("staff see the orders of their own dining hall only (D-2)", async () => {
  assert.deepEqual(await visibleFixtureOrders(recentOrdersScope(staffA)), [order1.id, order2.id].sort());
  assert.deepEqual(await visibleFixtureOrders(recentOrdersScope(staffB)), []);
});

test("the payment page finds an order only for the student who owns it (D-4)", async () => {
  const owner = await prisma.order.findFirst({ where: ownOrderByPaymentRef(student1.id, order1.paymentRef) });
  assert.equal(owner?.id, order1.id);
  assert.equal(await prisma.order.findFirst({ where: ownOrderByPaymentRef(student2.id, order1.paymentRef) }), null);
  assert.equal(await prisma.order.findFirst({ where: ownOrderByPaymentRef(staffA.id, order1.paymentRef) }), null);
});

test("users can mark only their own notifications as read (D-3)", async () => {
  const own = await prisma.notification.create({ data: { userId: student1.id, message: "own" } });
  const other = await prisma.notification.create({ data: { userId: student2.id, message: "other" } });

  assert.equal(await markNotificationAsReadFor(prisma, student1.id, other.id), false);
  assert.equal(await markNotificationAsReadFor(prisma, student1.id, "no-such-notification"), false);
  assert.equal(await markNotificationAsReadFor(prisma, student1.id, own.id), true);

  assert.equal((await prisma.notification.findUniqueOrThrow({ where: { id: own.id } })).isRead, true);
  assert.equal((await prisma.notification.findUniqueOrThrow({ where: { id: other.id } })).isRead, false);
});
