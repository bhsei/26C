// Test fixtures for the integration and end-to-end suites. Each fixture creates
// its own uniquely named records and deletes them again in cleanup(), so the
// suites can run against a seeded database. Use a disposable database anyway:
// the code under test (settlement, reminder sweeps, retention) acts on all rows.
import { createHash, randomBytes, randomUUID } from "node:crypto";
import prisma from "../../lib/prisma";
import type { Order, OrderStatus, Prisma } from "../../app/generated/prisma/client";

export { prisma };

const MINUTE = 60_000;

export type Fixture = Awaited<ReturnType<typeof createFixture>>;

export async function createFixture(label: string) {
  const tag = `${label}-${randomUUID().slice(0, 8)}`;
  const ids = { halls: [] as string[], users: [] as string[], foods: [] as string[], listings: [] as string[], destinations: [] as string[] };

  async function createHall(name: string) {
    const hall = await prisma.diningHall.create({ data: { name: `${name} ${tag}` } });
    ids.halls.push(hall.id);
    return hall;
  }

  async function createUser(name: string, role: "STUDENT" | "SUPERVISOR" | "ADMIN", diningHallId: string | null = null) {
    const user = await prisma.user.create({
      data: {
        email: `${name.toLowerCase().replace(/\s+/g, "-")}-${tag}@example.invalid`,
        password: "scrypt$fixture$not-a-real-hash",
        name: `${name} ${tag}`,
        role,
        diningHallId,
      },
    });
    ids.users.push(user.id);
    return user;
  }

  async function createFood(name: string) {
    const food = await prisma.food.create({ data: { name: `${name} ${tag}`, description: "Test fixture" } });
    ids.foods.push(food.id);
    return food;
  }

  async function createListing(diningHallId: string, foodId: string, over: Partial<Prisma.ListingUncheckedCreateInput> = {}) {
    const now = Date.now();
    const listing = await prisma.listing.create({
      data: {
        diningHallId,
        foodId,
        originalPriceCents: 1000,
        priceCents: 500,
        discountRate: 50,
        quantityTotal: 10,
        quantityRemaining: 8,
        pickupWindowStart: new Date(now + 60 * MINUTE),
        pickupWindowEnd: new Date(now + 120 * MINUTE),
        ...over,
      },
    });
    ids.listings.push(listing.id);
    return listing;
  }

  async function createOrder(
    listing: { id: string; pickupWindowStart: Date; pickupWindowEnd: Date },
    studentId: string,
    status: OrderStatus,
    over: Partial<Prisma.OrderUncheckedCreateInput> = {},
  ): Promise<Order> {
    const paid = status !== "PENDING_PAYMENT";
    return prisma.order.create({
      data: {
        listingId: listing.id,
        studentId,
        originalPriceCents: 1000,
        discountRate: 50,
        finalPriceCents: 500,
        platformFeeCents: 25,
        serviceFeeCents: 25,
        status,
        paymentRef: `wx_${randomUUID()}`,
        pickupCode: paid ? `T${randomBytes(6).toString("hex").toUpperCase()}` : null,
        paidAt: paid ? new Date() : null,
        pickupWindowStart: listing.pickupWindowStart,
        pickupWindowEnd: listing.pickupWindowEnd,
        ...over,
      },
    });
  }

  async function createDestination(name: string) {
    const destination = await prisma.rescueDestination.create({ data: { name: `${name} ${tag}`, type: "COMPOST", capacityKg: null } });
    ids.destinations.push(destination.id);
    return destination;
  }

  /** A signed-in session for the user, as the Cookie header value the browser would send. */
  async function sessionCookie(userId: string) {
    const token = randomBytes(32).toString("base64url");
    await prisma.authSession.create({
      data: { tokenHash: createHash("sha256").update(token).digest("hex"), userId, expiresAt: new Date(Date.now() + 60 * MINUTE) },
    });
    return `secondhelping_session=${token}`;
  }

  async function cleanup() {
    const listingFilter = { OR: [{ id: { in: ids.listings } }, { diningHallId: { in: ids.halls } }] };
    await prisma.rescueDispatch.deleteMany({ where: { OR: [{ diningHallId: { in: ids.halls } }, { destinationId: { in: ids.destinations } }] } });
    await prisma.rescueDestination.deleteMany({ where: { id: { in: ids.destinations } } });
    await prisma.listingEvent.deleteMany({ where: { listing: { is: listingFilter } } });
    // Deleting orders also deletes their impact records (cascade).
    await prisma.order.deleteMany({ where: { OR: [{ studentId: { in: ids.users } }, { listing: { is: listingFilter } }] } });
    await prisma.listing.deleteMany({ where: listingFilter });
    // Deleting users also deletes their sessions and notifications (cascade).
    await prisma.user.deleteMany({ where: { id: { in: ids.users } } });
    await prisma.food.deleteMany({ where: { id: { in: ids.foods } } });
    // Surplus forecast data of the fixture halls (forecasts first: they point at weather and events).
    const hallFilter = { diningHallId: { in: ids.halls } };
    await prisma.surplusForecast.deleteMany({ where: hallFilter });
    await prisma.dailyProduction.deleteMany({ where: hallFilter });
    await prisma.weatherObservation.deleteMany({ where: hallFilter });
    await prisma.campaignEvent.deleteMany({ where: hallFilter });
    await prisma.diningHall.deleteMany({ where: { id: { in: ids.halls } } });
  }

  return { tag, createHall, createUser, createFood, createListing, createOrder, createDestination, sessionCookie, cleanup };
}

export const minutesFromNow = (minutes: number) => new Date(Date.now() + minutes * MINUTE);
