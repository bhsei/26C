// Predictive surplus engine against a real database (REQ-FUNC-021, REQ-FUNC-027,
// REQ-FUNC-028; SAD QAS-9, D-2). Every call is limited to the fixture halls, so
// the seeded halls are not touched.
// Run with: pnpm test:integration (needs DATABASE_URL and a migrated database)
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createFixture, prisma, type Fixture } from "../helpers/fixtures";
import { generateSurplusForecasts, recordDailyProduction } from "../../lib/surplus-engine";
import { loadSurplusDashboard, loadTodaySurplusSummary } from "../../lib/surplus-dashboard";
import { chatToolsFor, executeChatTool } from "../../lib/chat-tools";
import { SURPLUS_MODEL_NAME, addDays, campusDay, dayKey, parseProductionEntry } from "../../lib/surplus-forecast";

const now = new Date();
const today = campusDay(now);
const tomorrow = addDays(today, 1);

let fx: Fixture;
let hallOn: { id: string; name: string };
let hallOff: { id: string; name: string };
let staffOn: Awaited<ReturnType<Fixture["createUser"]>>;
let staffOff: Awaited<ReturnType<Fixture["createUser"]>>;
let student: Awaited<ReturnType<Fixture["createUser"]>>;
let admin: Awaited<ReturnType<Fixture["createUser"]>>;

// Leftover dinners of the day `daysAgo` days before today: 28, 30 or 32 of 100 prepared.
const leftoverOn = (daysAgo: number) => 28 + ((daysAgo - 1) % 3) * 2;

before(async () => {
  fx = await createFixture("surplus");
  hallOn = await fx.createHall("Forecast Hall");
  hallOff = await fx.createHall("Opted-out Hall");
  await prisma.diningHall.update({ where: { id: hallOn.id }, data: { surplusForecastEnabled: true } });
  staffOn = await fx.createUser("Forecast Staff", "SUPERVISOR", hallOn.id);
  staffOff = await fx.createUser("Opted-out Staff", "SUPERVISOR", hallOff.id);
  student = await fx.createUser("Forecast Student", "STUDENT");
  admin = await fx.createUser("Forecast Admin", "ADMIN");
  // Four weeks of dinner logs in both halls; about 30% left over, which is high risk.
  await prisma.dailyProduction.createMany({
    data: [hallOn.id, hallOff.id].flatMap((diningHallId) =>
      Array.from({ length: 28 }, (_, index) => {
        const daysAgo = index + 1;
        const leftoverMeals = leftoverOn(daysAgo);
        return {
          diningHallId,
          producedOn: addDays(today, -daysAgo),
          service: "DINNER" as const,
          category: "COOKED_VEGETARIAN" as const,
          preparedMeals: 100,
          soldMeals: 100 - leftoverMeals,
          leftoverMeals,
          leftoverKg: leftoverMeals * 0.4,
        };
      })),
  });
});

after(async () => {
  await fx.cleanup();
  await prisma.$disconnect();
});

const notificationsOf = (userId: string) => prisma.notification.findMany({ where: { userId } });

test("a hall that has not opted in gets no forecast and no alert (opt-in, REQ-FUNC-021)", async () => {
  assert.deepEqual(await generateSurplusForecasts(prisma, { now, diningHallIds: [hallOff.id] }), { created: 0, alerts: 0 });
  assert.equal(await prisma.surplusForecast.count({ where: { diningHallId: hallOff.id } }), 0);
  assert.equal((await notificationsOf(staffOff.id)).length, 0);
  assert.equal(await loadTodaySurplusSummary(prisma, hallOff.id, now), null);
});

test("overlapping ticks write each forecast once and alert the hall's staff once", async () => {
  const runs = await Promise.all([
    generateSurplusForecasts(prisma, { now, diningHallIds: [hallOn.id] }),
    generateSurplusForecasts(prisma, { now, diningHallIds: [hallOn.id] }),
  ]);
  assert.equal(runs[0].created + runs[1].created, 2, "one series, today and tomorrow");
  assert.equal(runs[0].alerts + runs[1].alerts, 1, "only tomorrow's high risk is alerted");
  assert.deepEqual(await generateSurplusForecasts(prisma, { now, diningHallIds: [hallOn.id] }), { created: 0, alerts: 0 });

  const forecasts = await prisma.surplusForecast.findMany({ where: { diningHallId: hallOn.id }, orderBy: { forecastDate: "asc" } });
  assert.deepEqual(forecasts.map((row) => dayKey(row.forecastDate)), [dayKey(today), dayKey(tomorrow)]);
  const alerts = await notificationsOf(staffOn.id);
  assert.equal(alerts.length, 1);
  assert.match(alerts[0].message, /high leftover risk/);
  assert.match(alerts[0].message, /you decide how much to prepare/);
});

test("a forecast stores its range, the prep it could save, and the data it used (REQ-FUNC-021 AC2)", async () => {
  const row = await prisma.surplusForecast.findFirstOrThrow({
    where: { diningHallId: hallOn.id, forecastDate: tomorrow },
    include: { modelVersion: true },
  });
  // The same weekday 1-4 weeks before tomorrow, newest first: 6, 13, 20 and 27 days ago.
  const history = [6, 13, 20, 27].map(leftoverOn);
  assert.equal(row.lowerSurplusMeals, Math.min(...history));
  assert.equal(row.upperSurplusMeals, Math.max(...history));
  assert.equal(row.recommendedPrepReduction, Math.min(...history));
  assert.equal(row.modelVersion?.name, SURPLUS_MODEL_NAME);
  const inputs = row.inputs as { history: Array<{ leftoverMeals: number }>; risk: string; kgBasis: string };
  assert.deepEqual(inputs.history.map((entry) => entry.leftoverMeals), history);
  assert.equal(inputs.risk, "HIGH");
  assert.equal(inputs.kgBasis, "HISTORY");
});

test("the dashboard read model covers only the halls in scope (REQ-FUNC-028)", async () => {
  const dashboard = await loadSurplusDashboard(prisma, { hallIds: [hallOn.id], now });
  assert.deepEqual(dashboard.halls.map((hall) => hall.id), [hallOn.id]);
  assert.equal(dashboard.todayRows.length, 1);
  assert.equal(dashboard.tomorrowRows.length, 1);
  assert.ok([...dashboard.todayRows, ...dashboard.tomorrowRows].every((row) => row.hallId === hallOn.id));
  assert.equal(dashboard.tomorrowRows[0].risk, "HIGH");
  const summary = await loadTodaySurplusSummary(prisma, hallOn.id, now);
  assert.equal(summary?.items.length, 1);
});

test("staff log a service and correct it later, without duplicates (REQ-FUNC-027)", async () => {
  const input = { producedOn: dayKey(today), service: "LUNCH", category: "COOKED_MEAT", preparedMeals: "80", soldMeals: "60", leftoverMeals: "", leftoverKg: "8" };
  const first = parseProductionEntry(input, today);
  assert.ok(first.ok);
  await recordDailyProduction(prisma, hallOn.id, staffOn.id, first.entry);

  const corrected = parseProductionEntry({ ...input, soldMeals: "65", leftoverKg: "" }, today);
  assert.ok(corrected.ok);
  await recordDailyProduction(prisma, hallOn.id, staffOn.id, corrected.entry);

  const rows = await prisma.dailyProduction.findMany({ where: { diningHallId: hallOn.id, producedOn: today, service: "LUNCH", category: "COOKED_MEAT" } });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].soldMeals, 65);
  assert.equal(rows[0].leftoverMeals, 15, "a blank leftover is prepared minus sold");
  assert.equal(rows[0].leftoverKg, null);
  assert.equal(rows[0].recordedById, staffOn.id);
});

test("the chat assistant offers the forecast to staff and administrators only, in their scope (D-2)", async () => {
  const toolNames = (role: "STUDENT" | "SUPERVISOR" | "ADMIN") => chatToolsFor(role).map((tool) => tool.function.name);
  assert.ok(!toolNames("STUDENT").includes("get_surplus_forecast"));
  assert.ok(toolNames("SUPERVISOR").includes("get_surplus_forecast"));
  assert.ok(toolNames("ADMIN").includes("get_surplus_forecast"));
  assert.match(await executeChatTool("get_surplus_forecast", {}, student), /only available to dining hall staff/);

  // Staff get their own hall, whatever hall they name.
  const own = JSON.parse(await executeChatTool("get_surplus_forecast", { dining_hall: hallOff.name }, staffOn));
  assert.deepEqual(own.diningHalls.map((hall: { diningHall: string }) => hall.diningHall), [hallOn.name]);
  assert.equal(own.diningHalls[0].items[0].risk, "high");
  const off = JSON.parse(await executeChatTool("get_surplus_forecast", { day: "today" }, staffOff));
  assert.match(off.diningHalls[0].forecasting, /^off/);

  // Administrators can name any hall.
  const named = JSON.parse(await executeChatTool("get_surplus_forecast", { dining_hall: hallOn.name }, admin));
  assert.deepEqual(named.diningHalls.map((hall: { diningHall: string }) => hall.diningHall), [hallOn.name]);
  assert.match(await executeChatTool("get_surplus_forecast", { dining_hall: "no such hall" }, admin), /No dining hall matches/);
});
