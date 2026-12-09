import type { FoodCategory, MealService, Prisma, PrismaClient } from "@/app/generated/prisma/client";
import {
  HISTORY_WEEKS,
  MIN_HISTORY_WEEKS,
  SURPLUS_METHOD,
  SURPLUS_MODEL_FAMILY,
  SURPLUS_MODEL_LABEL,
  SURPLUS_MODEL_NAME,
  SURPLUS_MODEL_NOTES,
  addDays,
  campusDay,
  campusDayStart,
  categoryLabel,
  dayKey,
  forecastSurplus,
  formatDay,
  serviceLabel,
  type ProductionEntry,
  type ProductionPoint,
  type SurplusForecastResult,
} from "./surplus-forecast";

// Database layer of the predictive surplus engine (REQ-FUNC-021) and of the daily
// production log (REQ-FUNC-027). The method itself is in lib/surplus-forecast.ts.
// Nothing here writes listings, orders, prices, or rescue dispatches: the forecast
// is advisory, and the hall's staff decide what to prepare (SAD QAS-9).

type Db = PrismaClient | Prisma.TransactionClient;

export type SeriesKey = `${MealService}:${FoodCategory}`;
export const seriesKey = (service: MealService, category: FoodCategory): SeriesKey => `${service}:${category}`;

export type ProductionSeries = { service: MealService; category: FoodCategory; points: ProductionPoint[] };

const isUniqueViolation = (error: unknown) =>
  typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === "P2002";

/** Production logs of the halls between two day keys (inclusive), by hall and then by series. */
export async function loadProductionSeries(db: Db, hallIds: string[], from: Date, to: Date) {
  const rows = await db.dailyProduction.findMany({
    where: { diningHallId: { in: hallIds }, producedOn: { gte: from, lte: to }, category: { not: null } },
    orderBy: { producedOn: "asc" },
    select: { diningHallId: true, producedOn: true, service: true, category: true, preparedMeals: true, leftoverMeals: true, leftoverKg: true },
  });
  const byHall = new Map<string, Map<SeriesKey, ProductionSeries>>();
  for (const row of rows) {
    if (!row.category) continue;
    const key = seriesKey(row.service, row.category);
    const hall = byHall.get(row.diningHallId) ?? new Map<SeriesKey, ProductionSeries>();
    const series = hall.get(key) ?? { service: row.service, category: row.category, points: [] };
    series.points.push({ day: row.producedOn, preparedMeals: row.preparedMeals, leftoverMeals: row.leftoverMeals, leftoverKg: row.leftoverKg });
    hall.set(key, series);
    byHall.set(row.diningHallId, hall);
  }
  return byHall;
}

/** The ModelVersion row of the baseline, created on first use. */
export async function ensureSurplusModelVersion(db: Db) {
  const existing = await db.modelVersion.findUnique({ where: { name: SURPLUS_MODEL_NAME } });
  if (existing) return existing;
  try {
    return await db.modelVersion.create({
      data: {
        name: SURPLUS_MODEL_NAME,
        modelFamily: SURPLUS_MODEL_FAMILY,
        versionLabel: SURPLUS_MODEL_LABEL,
        notes: SURPLUS_MODEL_NOTES,
        publishedAt: new Date(),
      },
    });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    return db.modelVersion.findUniqueOrThrow({ where: { name: SURPLUS_MODEL_NAME } });
  }
}

/** The JSON stored in SurplusForecast.inputs: the data a forecast used (REQ-FUNC-021 AC2). */
export function forecastInputs(result: SurplusForecastResult): Prisma.InputJsonValue {
  return {
    method: SURPLUS_METHOD,
    historyWeeks: HISTORY_WEEKS,
    minHistoryWeeks: MIN_HISTORY_WEEKS,
    history: result.history,
    kgPerMeal: result.kgPerMeal,
    kgBasis: result.kgBasis,
    expectedPreparedMeals: result.expectedPreparedMeals,
    surplusShare: Math.round(result.surplusShare * 1000) / 1000,
    risk: result.risk,
  };
}

function forecastNote(result: SurplusForecastResult) {
  const weekday = formatDay(result.targetDay, { weekday: "long" });
  const values = result.history.map((entry) => entry.leftoverMeals).join(", ");
  const dates = result.history.map((entry) => entry.day).join(", ");
  return `Average of ${result.history.length} previous ${weekday}s (${dates}): ${values} leftover meals. Weather and events are context only.`;
}

const alertPrefix = (targetDay: Date) =>
  `Surplus forecast for ${formatDay(targetDay, { weekday: "long", month: "short", day: "numeric" })}: high leftover risk.`;

function alertMessage(targetDay: Date, high: Array<{ service: MealService; category: FoodCategory; result: SurplusForecastResult }>) {
  const items = high
    .map(({ service, category, result }) =>
      `${serviceLabel[service]} · ${categoryLabel[category]}: about ${result.predictedMeals} leftover meals (${result.lowMeals}–${result.highMeals}); preparing up to ${result.recommendedPrepReduction} fewer would not have caused a shortage in any of the ${result.history.length} weeks it is based on (${result.history.map((entry) => entry.day).join(", ")})`)
    .join("; ");
  return `${alertPrefix(targetDay)} ${items}. This is a suggestion; you decide how much to prepare.`;
}

type EventCandidate = { id: string; diningHallId: string | null; startsAt: Date; endsAt: Date; expectedAttendance: number | null };

/** The campus event that overlaps a campus day for a hall: the hall's own first, then the largest. */
export function eventForDay(events: readonly EventCandidate[], hallId: string, day: Date) {
  const start = campusDayStart(day);
  const end = campusDayStart(addDays(day, 1));
  return events
    .filter((event) => (event.diningHallId === null || event.diningHallId === hallId) && event.startsAt < end && event.endsAt > start)
    .sort((a, b) => Number(b.diningHallId === hallId) - Number(a.diningHallId === hallId) || (b.expectedAttendance ?? 0) - (a.expectedAttendance ?? 0))[0] ?? null;
}

/**
 * Writes the forecasts of today and tomorrow for the halls that opted in. Runs on
 * every scheduler tick and when a hall turns forecasting on. Idempotent: a
 * forecast is written once per hall, day, series, and model version (unique key),
 * and a hall's forecasts for one day are written in one transaction together with
 * its high-risk alert, so overlapping ticks cannot write or alert twice. Forecasts
 * already written are never changed (they are the record of what was predicted).
 */
export async function generateSurplusForecasts(db: PrismaClient, options: { now?: Date; diningHallIds?: string[] } = {}) {
  const now = options.now ?? new Date();
  const today = campusDay(now);
  const tomorrow = addDays(today, 1);
  const halls = await db.diningHall.findMany({
    where: { surplusForecastEnabled: true, ...(options.diningHallIds ? { id: { in: options.diningHallIds } } : {}) },
    select: { id: true, supervisors: { where: { role: "SUPERVISOR" }, select: { id: true } } },
  });
  if (halls.length === 0) return { created: 0, alerts: 0 };
  const hallIds = halls.map((hall) => hall.id);
  const model = await ensureSurplusModelVersion(db);

  const [seriesByHall, existing, weather, events] = await Promise.all([
    loadProductionSeries(db, hallIds, addDays(today, -7 * HISTORY_WEEKS), today),
    db.surplusForecast.findMany({
      where: { diningHallId: { in: hallIds }, forecastDate: { in: [today, tomorrow] }, modelVersionId: model.id },
      select: { diningHallId: true, forecastDate: true, service: true, category: true },
    }),
    db.weatherObservation.findMany({
      where: { diningHallId: { in: hallIds }, observedAt: { lte: now, gte: addDays(now, -2) } },
      orderBy: { observedAt: "desc" },
      distinct: ["diningHallId"],
      select: { id: true, diningHallId: true },
    }),
    db.campaignEvent.findMany({
      where: {
        startsAt: { lt: campusDayStart(addDays(today, 2)) },
        endsAt: { gt: campusDayStart(today) },
        OR: [{ diningHallId: null }, { diningHallId: { in: hallIds } }],
      },
      select: { id: true, diningHallId: true, startsAt: true, endsAt: true, expectedAttendance: true },
    }),
  ]);
  const written = new Set(existing.map((row) => `${row.diningHallId}|${dayKey(row.forecastDate)}|${row.service}|${row.category}`));
  const latestWeather = new Map(weather.map((row) => [row.diningHallId, row.id]));

  let created = 0;
  let alerts = 0;
  for (const hall of halls) {
    const series = [...(seriesByHall.get(hall.id)?.values() ?? [])];
    for (const target of [today, tomorrow]) {
      const pending = series.flatMap(({ service, category, points }) => {
        if (written.has(`${hall.id}|${dayKey(target)}|${service}|${category}`)) return [];
        const result = forecastSurplus(points, target);
        return result ? [{ service, category, result }] : [];
      });
      if (pending.length === 0) continue;

      const event = eventForDay(events, hall.id, target);
      const high = target.getTime() === tomorrow.getTime() ? pending.filter((row) => row.result.risk === "HIGH") : [];
      // skipDuplicates: a series another tick wrote first is skipped, not a reason to roll back the others.
      // Only a tick that inserted something alerts, and a hall's staff get one alert per forecast day.
      const outcome = await db.$transaction(async (tx) => {
        const inserted = await tx.surplusForecast.createMany({
          skipDuplicates: true,
          data: pending.map(({ service, category, result }) => ({
            diningHallId: hall.id,
            category,
            service,
            forecastDate: target,
            predictedSurplusMeals: result.predictedMeals,
            lowerSurplusMeals: result.lowMeals,
            upperSurplusMeals: result.highMeals,
            predictedSurplusKg: result.predictedKg,
            recommendedPrepReduction: result.recommendedPrepReduction,
            inputs: forecastInputs(result),
            modelVersionId: model.id,
            weatherObservationId: latestWeather.get(hall.id) ?? null,
            campaignEventId: event?.id ?? null,
            notes: forecastNote(result),
            createdAt: now,
          })),
        });
        let notified = 0;
        if (inserted.count > 0 && high.length > 0 && hall.supervisors.length > 0) {
          const already = await tx.notification.findMany({
            where: { userId: { in: hall.supervisors.map((supervisor) => supervisor.id) }, message: { startsWith: alertPrefix(target) } },
            select: { userId: true },
          });
          const alerted = new Set(already.map((row) => row.userId));
          const message = alertMessage(target, high);
          const recipients = hall.supervisors.filter((supervisor) => !alerted.has(supervisor.id));
          await tx.notification.createMany({ data: recipients.map((supervisor) => ({ userId: supervisor.id, message })) });
          notified = recipients.length;
        }
        return { inserted: inserted.count, notified };
      });
      created += outcome.inserted;
      alerts += outcome.notified;
    }
  }
  return { created, alerts };
}

/** Creates or corrects one production log entry of the staff member's own hall (REQ-FUNC-027). */
export async function recordDailyProduction(db: Db, diningHallId: string, recordedById: string, entry: ProductionEntry) {
  const values = {
    preparedMeals: entry.preparedMeals,
    soldMeals: entry.soldMeals,
    leftoverMeals: entry.leftoverMeals,
    leftoverKg: entry.leftoverKg,
    recordedById,
  };
  return db.dailyProduction.upsert({
    where: {
      diningHallId_producedOn_category_service: {
        diningHallId,
        producedOn: entry.producedOn,
        category: entry.category,
        service: entry.service,
      },
    },
    create: { diningHallId, producedOn: entry.producedOn, category: entry.category, service: entry.service, ...values },
    update: values,
  });
}
