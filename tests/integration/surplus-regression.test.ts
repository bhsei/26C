// Regression tests for bugs found by the surplus engine bug hunt (2026-12-09), against a real database.
// Run with: pnpm test:integration
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import type { PrismaClient } from "../../app/generated/prisma/client";
import { createFixture, prisma, type Fixture } from "../helpers/fixtures";
import { generateSurplusForecasts } from "../../lib/surplus-engine";
import { loadSurplusDashboard } from "../../lib/surplus-dashboard";
import { executeChatTool } from "../../lib/chat-tools";
import { addDays, campusDay } from "../../lib/surplus-forecast";

// A fixed Wednesday, 10:00 in Beijing; tomorrow is Thursday.
const NOW = new Date("2026-12-09T02:00:00Z");
const TODAY = campusDay(NOW);
const TOMORROW = addDays(TODAY, 1);

let fx: Fixture;
before(async () => { fx = await createFixture("surplus-reg"); });
after(async () => { await fx.cleanup(); await prisma.$disconnect(); });

type Log = { daysAgo: number; leftover: number; category?: "COOKED_MEAT" | "BAKERY_DELI" | "DAIRY_BASED" | "FRESH_PRODUCE" };
async function newHall(name: string) {
  const hall = await fx.createHall(name);
  await prisma.diningHall.update({ where: { id: hall.id }, data: { surplusForecastEnabled: true } });
  const staff = await fx.createUser(`${name} staff`, "SUPERVISOR", hall.id);
  return { hall, staff };
}
const log = (hallId: string, rows: Log[]) =>
  prisma.dailyProduction.createMany({
    data: rows.map((row) => ({
      diningHallId: hallId, producedOn: addDays(TODAY, -row.daysAgo), service: "DINNER" as const,
      category: row.category ?? "COOKED_MEAT", preparedMeals: 100, soldMeals: 100 - row.leftover, leftoverMeals: row.leftover,
    })),
  });
const alertsOf = (userId: string) => prisma.notification.findMany({ where: { userId, message: { contains: "Surplus forecast" } } });
const run = (hallId: string, now = NOW, db: PrismaClient = prisma) => generateSurplusForecasts(db, { now, diningHallIds: [hallId] });

test("B3 a hall's staff get one high-risk alert per day, even if a second series becomes forecastable later", async () => {
  const { hall, staff } = await newHall("B3 Hall");
  await log(hall.id, [6, 13, 20].map((daysAgo) => ({ daysAgo, leftover: 40 })));
  await run(hall.id);
  await log(hall.id, [6, 13].map((daysAgo) => ({ daysAgo, leftover: 50, category: "BAKERY_DELI" as const })));
  await run(hall.id, new Date(NOW.getTime() + 60_000));
  assert.equal((await alertsOf(staff.id)).length, 1);
  // The second series is still forecast.
  assert.equal(await prisma.surplusForecast.count({ where: { diningHallId: hall.id, forecastDate: TOMORROW } }), 2);
});

test("B4 a series another tick already wrote does not hold back the other series of that hall and day", async () => {
  const { hall } = await newHall("B4 Hall");
  await log(hall.id, [6, 13, 20].flatMap((daysAgo) => [{ daysAgo, leftover: 30 }, { daysAgo, leftover: 30, category: "DAIRY_BASED" as const }]));
  await run(hall.id); // writes both; then delete one to mimic a tick that read "existing" too early
  await prisma.surplusForecast.deleteMany({ where: { diningHallId: hall.id, forecastDate: TOMORROW, category: "DAIRY_BASED" } });
  const stale = new Proxy(prisma, {
    get(target, property, receiver) {
      if (property === "surplusForecast") {
        const delegate = Reflect.get(target, property, receiver);
        return new Proxy(delegate, { get: (d, p) => (p === "findMany" ? async () => [] : Reflect.get(d, p).bind(d)) });
      }
      const value = Reflect.get(target, property, receiver);
      return typeof value === "function" ? value.bind(target) : value;
    },
  }) as PrismaClient;
  await run(hall.id, NOW, stale); // COOKED_MEAT exists (duplicate), DAIRY_BASED does not
  assert.equal(await prisma.surplusForecast.count({ where: { diningHallId: hall.id, forecastDate: TOMORROW, category: "DAIRY_BASED" } }), 1);
});

test("B7 the alert and the note name the dates when the history has gaps", async () => {
  const { hall, staff } = await newHall("B7 Hall");
  await log(hall.id, [6, 27].map((daysAgo) => ({ daysAgo, leftover: 45 })));
  await run(hall.id);
  const [alert] = await alertsOf(staff.id);
  const row = await prisma.surplusForecast.findFirstOrThrow({ where: { diningHallId: hall.id, forecastDate: TOMORROW } });
  assert.doesNotMatch(alert.message, /last 2 weeks/);
  assert.match(alert.message, /2026-12-03/);
  assert.match(alert.message, /2026-11-12/);
  assert.match(row.notes ?? "", /2026-12-03, 2026-11-12/);
});

test("B8 chat: a name matching several halls asks which one; % and _ are not wildcards; an exact name wins", async () => {
  const admin = await fx.createUser("B8 Admin", "ADMIN");
  const north = await newHall("B8 Twin North");
  await newHall("B8 Twin South");
  assert.match(await executeChatTool("get_surplus_forecast", { dining_hall: "B8 Twin" }, admin), /matches several dining halls/);
  for (const pattern of ["%", "_", "%%%"]) {
    assert.match(await executeChatTool("get_surplus_forecast", { dining_hall: pattern }, admin), /No dining hall matches/, pattern);
  }
  const exact = JSON.parse(await executeChatTool("get_surplus_forecast", { dining_hall: north.hall.name }, admin));
  assert.deepEqual(exact.diningHalls.map((h: { diningHall: string }) => h.diningHall), [north.hall.name]);
});

test("B9 a series that started today has no missing logs", async () => {
  const { hall } = await newHall("B9 Hall");
  await log(hall.id, [{ daysAgo: 0, leftover: 5, category: "FRESH_PRODUCE" }]);
  assert.equal((await loadSurplusDashboard(prisma, { hallIds: [hall.id], now: NOW })).halls[0].missingLogs, 0);
  // Started 3 days ago, logged only that day: the 2 later days are missing.
  const other = await newHall("B9 Other");
  await log(other.hall.id, [{ daysAgo: 3, leftover: 5, category: "FRESH_PRODUCE" }]);
  assert.equal((await loadSurplusDashboard(prisma, { hallIds: [other.hall.id], now: NOW })).halls[0].missingLogs, 2);
});
