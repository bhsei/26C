// Concurrent state changes against a real database (SAD I-4, D-9, Table 36).
// Run with: pnpm test:integration (needs DATABASE_URL and a migrated database)
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createFixture, minutesFromNow, prisma, type Fixture } from "../helpers/fixtures";
import { createListingUnlessDuplicate } from "../../lib/listings";
import { claimReminder, sendDueReminders } from "../../lib/reminders";
import { settleUnavailableOrders } from "../../lib/order-lifecycle";

let fx: Fixture;
let hall: { id: string };
let staff: { id: string };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A gate that a transaction waits on, to hold its locks until the test opens it. */
function gate() {
  let open!: () => void;
  const opened = new Promise<void>((resolve) => (open = resolve));
  return { open, opened };
}

before(async () => {
  fx = await createFixture("concurrency");
  hall = await fx.createHall("Concurrency Hall");
  staff = await fx.createUser("Concurrency Staff", "SUPERVISOR", hall.id);
});

after(async () => {
  await fx.cleanup();
  await prisma.$disconnect();
});

test("simultaneous submissions create one active listing of a dish per hall (I-4)", async () => {
  const food = await fx.createFood("Duplicate Meal");
  const input = {
    diningHallId: hall.id,
    createdById: staff.id,
    foodId: food.id,
    originalPriceCents: 1200,
    discountRate: 40,
    autoPricingEnabled: false,
    quantityTotal: 5,
    pickupWindowStart: minutesFromNow(60),
    pickupWindowEnd: minutesFromNow(180),
  };

  const results = await Promise.all(Array.from({ length: 6 }, () => createListingUnlessDuplicate(prisma, input)));

  assert.equal(results.filter(Boolean).length, 1);
  assert.equal(await prisma.listing.count({ where: { diningHallId: hall.id, foodId: food.id, status: "ACTIVE" } }), 1);
  assert.equal(await createListingUnlessDuplicate(prisma, input), null);
});

test("listing creation waits for a creation in progress in the same hall, then sees its listing (I-4)", async () => {
  const food = await fx.createFood("Interleaved Meal");
  const input = {
    diningHallId: hall.id,
    createdById: staff.id,
    foodId: food.id,
    originalPriceCents: 900,
    discountRate: 30,
    autoPricingEnabled: false,
    quantityTotal: 3,
    pickupWindowStart: minutesFromNow(60),
    pickupWindowEnd: minutesFromNow(180),
  };
  // Another submission holds the hall's lock and has not inserted its listing yet.
  const locked = gate();
  const release = gate();
  const inProgress = prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "DiningHall" WHERE "id" = ${hall.id} FOR UPDATE`;
    locked.open();
    await release.opened;
    await tx.listing.create({
      data: { ...input, priceCents: 630, quantityRemaining: input.quantityTotal },
    });
  });
  await locked.opened;

  // Without the lock, this check would run now, find nothing, and insert a duplicate.
  const attempt = createListingUnlessDuplicate(prisma, input);
  await sleep(200);
  release.open();
  await inProgress;

  assert.equal(await attempt, null);
  assert.equal(await prisma.listing.count({ where: { diningHallId: hall.id, foodId: food.id, status: "ACTIVE" } }), 1);
});

test("two overlapping claims of the same reminder: exactly one sends it (D-9)", async () => {
  const student = await fx.createUser("Claim Student", "STUDENT");
  const food = await fx.createFood("Claim Meal");
  const listing = await fx.createListing(hall.id, food.id, { pickupWindowStart: minutesFromNow(5), pickupWindowEnd: minutesFromNow(120) });
  const order = await fx.createOrder(listing, student.id, "RESERVED");

  // The first tick has claimed the reminder but not committed yet. The second tick
  // read the order earlier, so it also tries to claim it. (The old check-then-act
  // sweep sent the reminder twice in exactly this interleaving.)
  const claimed = gate();
  const commit = gate();
  const first = prisma.$transaction(async (tx) => {
    const sent = await claimReminder(tx, order, "reminderOpenSent", "opens in 10 minutes (first tick)");
    claimed.open();
    await commit.opened;
    return sent;
  });
  await claimed.opened;
  const second = prisma.$transaction((tx) => claimReminder(tx, order, "reminderOpenSent", "opens in 10 minutes (second tick)"));
  await sleep(200);
  commit.open();

  assert.deepEqual(await Promise.all([first, second]), [true, false]);
  assert.equal(await prisma.notification.count({ where: { userId: student.id } }), 1);
});

test("overlapping reminder sweeps send a reminder once, and later ticks send nothing more (D-9)", async () => {
  const student = await fx.createUser("Reminder Student", "STUDENT");
  const food = await fx.createFood("Reminder Meal");
  const listing = await fx.createListing(hall.id, food.id, { pickupWindowStart: minutesFromNow(5), pickupWindowEnd: minutesFromNow(120) });
  const order = await fx.createOrder(listing, student.id, "RESERVED");

  const now = new Date();
  await Promise.all([sendDueReminders(prisma, now), sendDueReminders(prisma, now), sendDueReminders(prisma, now)]);
  await sendDueReminders(prisma, new Date());

  const reminders = await prisma.notification.count({ where: { userId: student.id, message: { contains: "opens in" } } });
  assert.equal(reminders, 1);
  assert.equal((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).reminderOpenSent, true);
});

test("a crash between claiming a reminder and writing it rolls both back, and the next sweep sends it (D-9)", async () => {
  const student = await fx.createUser("Crash Student", "STUDENT");
  const food = await fx.createFood("Crash Meal");
  const listing = await fx.createListing(hall.id, food.id, { pickupWindowStart: minutesFromNow(5), pickupWindowEnd: minutesFromNow(120) });
  const order = await fx.createOrder(listing, student.id, "RESERVED");

  await assert.rejects(
    prisma.$transaction(async (tx) => {
      await claimReminder(tx, order, "reminderOpenSent", "claimed before the crash");
      throw new Error("simulated crash");
    }),
    /simulated crash/,
  );
  assert.equal((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).reminderOpenSent, false);
  assert.equal(await prisma.notification.count({ where: { userId: student.id } }), 0);

  await sendDueReminders(prisma, new Date());
  assert.equal(await prisma.notification.count({ where: { userId: student.id, message: { contains: "opens in" } } }), 1);
});

test("concurrent settlement expires a missed order once, with one refund and one notification (Table 36)", async () => {
  const student = await fx.createUser("Settlement Student", "STUDENT");
  const food = await fx.createFood("Settlement Meal");
  const listing = await fx.createListing(hall.id, food.id, { pickupWindowStart: minutesFromNow(-90), pickupWindowEnd: minutesFromNow(-1) });
  const order = await fx.createOrder(listing, student.id, "RESERVED");

  const now = new Date();
  await Promise.all([settleUnavailableOrders(now), settleUnavailableOrders(now), settleUnavailableOrders(now)]);

  const settled = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
  assert.equal(settled.status, "EXPIRED");
  assert.equal(settled.refundAmountCents, 550);
  assert.equal(await prisma.notification.count({ where: { userId: student.id, message: { contains: "missed your pickup window" } } }), 1);
  // The staff member of the hall gets one notification too.
  assert.equal(await prisma.notification.count({ where: { userId: staff.id, message: { contains: settled.pickupCode ?? "-" } } }), 1);
});
