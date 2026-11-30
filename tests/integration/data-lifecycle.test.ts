// Impact records, retention, and the rescue-dispatch foreign key against a real
// database (SAD D-5, D-6, Table 30, Finding 16).
// Run with: pnpm test:integration (needs DATABASE_URL and a migrated database)
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createFixture, minutesFromNow, prisma, type Fixture } from "../helpers/fixtures";
import { getImpactReport, syncImpactRecords } from "../../lib/sync";
import { METHOD_VERSION } from "../../lib/estimator";
import { purgeExpiredPersonalData } from "../../lib/retention";
import { getDispatchLink, getDispatchesForListings, hasOpenRescueDispatch, RESCUE_EVENT } from "../../lib/rescue-dispatch";

const DAY = 24 * 60 * 60 * 1000;

let fx: Fixture;
let hall: { id: string };

before(async () => {
  fx = await createFixture("lifecycle");
  hall = await fx.createHall("Lifecycle Hall");
});

after(async () => {
  await fx.cleanup();
  await prisma.$disconnect();
});

test("a confirmed pickup gets exactly one impact record, which the hall's report counts (D-5, D-6)", async () => {
  const student = await fx.createUser("Impact Student", "STUDENT");
  const food = await fx.createFood("Impact Meal");
  const listing = await fx.createListing(hall.id, food.id, { pickupWindowStart: minutesFromNow(-30), pickupWindowEnd: minutesFromNow(30) });
  const order = await fx.createOrder(listing, student.id, "PICKED_UP", { pickedUpAt: new Date() });

  await syncImpactRecords(prisma, { onlyMissing: true }); // the scheduler tick
  await syncImpactRecords(prisma, { orderIds: [order.id] }); // confirmPickup, run again: idempotent
  assert.equal(await prisma.impactRecord.count({ where: { orderId: order.id, methodVersion: METHOD_VERSION } }), 1);

  // The overview (/) and the staff report (/impact) both read this report.
  const report = await getImpactReport(prisma, { diningHallId: hall.id });
  assert.equal(report.methodVersion, METHOD_VERSION);
  assert.equal(report.aggregates.ALL.mealsRescued.total, 1);
  assert.equal(report.aggregates.ALL.studentSavings.total, 500);
});

test("a staff member without a dining hall gets an empty impact report", async () => {
  const report = await getImpactReport(prisma, { diningHallId: "" });
  assert.equal(report.aggregates.ALL.mealsRescued.total, 0);
});

test("the retention sweep deletes expired sessions and notifications older than 90 days (Table 30)", async () => {
  const user = await fx.createUser("Retention Student", "STUDENT");
  const now = new Date();
  const session = (expiresAt: Date) =>
    prisma.authSession.create({ data: { tokenHash: randomBytes(32).toString("hex"), userId: user.id, expiresAt } });
  const expired = await session(new Date(now.getTime() - 1000));
  const live = await session(new Date(now.getTime() + DAY));
  const old = await prisma.notification.create({ data: { userId: user.id, message: "old", createdAt: new Date(now.getTime() - 91 * DAY) } });
  const recent = await prisma.notification.create({ data: { userId: user.id, message: "recent", createdAt: new Date(now.getTime() - 89 * DAY) } });

  await purgeExpiredPersonalData(prisma, now);

  assert.equal(await prisma.authSession.count({ where: { id: expired.id } }), 0);
  assert.equal(await prisma.authSession.count({ where: { id: live.id } }), 1);
  assert.equal(await prisma.notification.count({ where: { id: old.id } }), 0);
  assert.equal(await prisma.notification.count({ where: { id: recent.id } }), 1);
});

test("a rescue dispatch references its listing through a foreign key (Finding 16)", async () => {
  const food = await fx.createFood("Rescue Meal");
  const listing = await fx.createListing(hall.id, food.id);
  const destination = await fx.createDestination("Compost");

  const dispatch = await prisma.rescueDispatch.create({
    data: { diningHallId: hall.id, destinationId: destination.id, listingId: listing.id, dispatchedAt: new Date(), kgRedistributed: 2, status: "DISPATCHED" },
  });
  await prisma.listingEvent.create({
    data: {
      listingId: listing.id,
      eventType: RESCUE_EVENT.CREATED,
      metadata: {
        dispatchId: dispatch.id, destinationId: destination.id, destinationName: destination.name, units: 4, unitsWithdrawnFromSale: 4,
        estimatedKg: 2, dispatchStatus: "DISPATCHED", recommendationStatus: "RECOMMENDED", usedFallback: false,
        requiresApproval: false, reason: "test", explanation: "test", candidateDestinationIds: [destination.id],
      },
    },
  });

  assert.equal(await hasOpenRescueDispatch(prisma, listing.id), true);
  const link = await getDispatchLink(prisma, dispatch.id);
  assert.equal(link?.listingId, listing.id);
  assert.equal(link?.created.unitsWithdrawnFromSale, 4);
  const linked = await getDispatchesForListings(prisma, [listing.id]);
  assert.deepEqual(linked.map((d) => d.id), [dispatch.id]);

  // The database itself rejects a dispatch for a listing that does not exist.
  await assert.rejects(
    prisma.rescueDispatch.create({
      data: { diningHallId: hall.id, destinationId: destination.id, listingId: "no-such-listing", dispatchedAt: new Date(), status: "PLANNED" },
    }),
  );
});
