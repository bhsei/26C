import type { FoodCategory, MealService, PrismaClient, RescueDestinationType } from "@/app/generated/prisma/client";
import { ImpactEstimator } from "./estimator";
import { loadRescueDestinations } from "./rescue-dispatch";
import { loadProductionSeries, type ProductionSeries } from "./surplus-engine";
import {
  EVALUATION_DAYS,
  HISTORY_WEEKS,
  SURPLUS_MODEL_NAME,
  addDays,
  backtestSeries,
  campusDay,
  campusDayStart,
  dayKey,
  formatDay,
  summarizeAccuracy,
  surplusRisk,
  type AccuracySummary,
  type BacktestPoint,
  type SurplusRisk,
} from "./surplus-forecast";
import { DEFAULT_UNIT_WEIGHT_KG } from "./rescue-routing";

// Read model of the surplus dashboards: the campus dashboard of administrators
// (/admin, every hall or one) and the forecast page of a hall's staff (/forecast).
// Read-only. The caller decides which halls are in scope (lib/access-scope.ts).

export type HallSummary = {
  id: string;
  name: string;
  enabled: boolean;
  lastLoggedDay: Date | null;
  /** Log entries missing in the last 7 days, for the series the hall logged in the last 4 weeks. */
  missingLogs: number;
  tomorrow: { meals: number; low: number; high: number; reduction: number; services: number } | null;
  accuracy: AccuracySummary;
};

export type ForecastRow = {
  id: string;
  hallId: string;
  hallName: string;
  day: Date;
  service: MealService;
  category: FoodCategory;
  meals: number;
  low: number;
  high: number;
  kg: number;
  kgPerMeal: number;
  reduction: number;
  risk: SurplusRisk;
  history: Array<{ day: string; leftoverMeals: number }>;
  createdAt: Date;
  event: { name: string; expectedAttendance: number | null } | null;
  weather: { condition: string | null; temperatureC: number | null; precipitationMm: number | null } | null;
  /** kg CO2e per kg of this category (Impact Estimator emission factor), when one exists. */
  co2ePerKg: number | null;
};

export type ChartDay = {
  key: string;
  /** Full date, for the tooltip and the table view. */
  label: string;
  /** Short date, for the axis. */
  tick: string;
  /** Logged leftovers of the services that also have a forecast that day. */
  actual: number | null;
  forecast: number | null;
  low: number | null;
  high: number | null;
  naive: number | null;
  kind: "past" | "today" | "tomorrow";
};

export type AccuracyRow = { hallName: string; service: MealService; category: FoodCategory; summary: AccuracySummary };

export type DestinationCapacity = { name: string; type: RescueDestinationType; freeKg: number | null };

export type SurplusDashboard = {
  today: Date;
  tomorrow: Date;
  generatedAt: Date;
  halls: HallSummary[];
  enabledHalls: number;
  todayRows: ForecastRow[];
  tomorrowRows: ForecastRow[];
  chart: ChartDay[];
  accuracy: { overall: AccuracySummary; rows: AccuracyRow[] };
  connections: {
    closingBags: { listings: number; portionsOffered: number; portionsPickedUp: number; autoPricedListings: number };
    rescue: { expectedKgToday: number; humanFreeKg: number | null; compostFreeKg: number | null; destinations: DestinationCapacity[] };
    impact: { reductionMeals: number; reductionKg: number; reductionCo2eKg: number; atStakeKg: number; atStakeCo2eKg: number; factorCoverage: number | null };
  };
  upcomingEvents: Array<{ id: string; name: string; startsAt: Date; endsAt: Date; expectedAttendance: number | null; hallName: string | null; notes: string | null }>;
  logs: { inView: number; loadedWithoutRecorder: number };
  model: { name: string; versionLabel: string; notes: string | null } | null;
};

const round1 = (value: number) => Math.round(value * 10) / 10;
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const isHumanDestination = (type: RescueDestinationType) => type === "PANTRY" || type === "SHELTER" || type === "STAFF_KITCHEN";

function readInputs(value: unknown) {
  const inputs = (value && typeof value === "object" && !Array.isArray(value) ? value : {}) as Record<string, unknown>;
  const history = Array.isArray(inputs.history)
    ? inputs.history.flatMap((entry) => {
        const item = entry as Record<string, unknown>;
        return typeof item?.day === "string" && typeof item?.leftoverMeals === "number" ? [{ day: item.day, leftoverMeals: item.leftoverMeals }] : [];
      })
    : [];
  return {
    history,
    kgPerMeal: typeof inputs.kgPerMeal === "number" ? inputs.kgPerMeal : null,
    expectedPreparedMeals: typeof inputs.expectedPreparedMeals === "number" ? inputs.expectedPreparedMeals : null,
  };
}

/** Sums the services of each day that have both a log and a backtest forecast. */
function chartPastDays(points: BacktestPoint[][], days: Date[]): ChartDay[] {
  return days.map((day) => {
    const key = dayKey(day);
    const onDay = points.flatMap((series) => series.filter((point) => dayKey(point.day) === key));
    const compared = onDay.filter((point) => point.forecast !== null);
    const base = { key, label: formatDay(day), tick: formatDay(day, { month: "short", day: "numeric" }), kind: "past" as const };
    if (compared.length === 0) {
      return { ...base, actual: onDay.length ? sum(onDay.map((point) => point.actual)) : null, forecast: null, low: null, high: null, naive: null };
    }
    return {
      ...base,
      actual: sum(compared.map((point) => point.actual)),
      forecast: sum(compared.map((point) => point.forecast!)),
      low: sum(compared.map((point) => point.low!)),
      high: sum(compared.map((point) => point.high!)),
      naive: compared.every((point) => point.naive !== null) ? sum(compared.map((point) => point.naive!)) : null,
    };
  });
}

export async function loadSurplusDashboard(db: PrismaClient, options: { hallIds: "ALL" | string[]; now?: Date }): Promise<SurplusDashboard> {
  const now = options.now ?? new Date();
  const today = campusDay(now);
  const tomorrow = addDays(today, 1);
  const evaluationStart = addDays(today, -EVALUATION_DAYS);

  const halls = await db.diningHall.findMany({
    where: options.hallIds === "ALL" ? {} : { id: { in: options.hallIds } },
    select: { id: true, name: true, surplusForecastEnabled: true },
    orderBy: { name: "asc" },
  });
  const hallIds = halls.map((hall) => hall.id);
  const enabledIds = halls.filter((hall) => hall.surplusForecastEnabled).map((hall) => hall.id);
  const hallName = new Map(halls.map((hall) => [hall.id, hall.name]));

  const [seriesByHall, lastLogs, stored, destinations, factors, listings, events, logCounts, model] = await Promise.all([
    loadProductionSeries(db, hallIds, addDays(evaluationStart, -7 * HISTORY_WEEKS), today),
    db.dailyProduction.groupBy({ by: ["diningHallId"], where: { diningHallId: { in: hallIds } }, _max: { producedOn: true } }),
    db.surplusForecast.findMany({
      where: { diningHallId: { in: enabledIds }, forecastDate: { in: [today, tomorrow] }, modelVersion: { is: { name: SURPLUS_MODEL_NAME } } },
      include: { weatherObservation: true, campaignEvent: true },
      orderBy: [{ forecastDate: "asc" }, { diningHallId: "asc" }, { service: "asc" }, { category: "asc" }],
    }),
    loadRescueDestinations(db, now),
    db.emissionFactor.findMany(),
    db.listing.findMany({
      where: { diningHallId: { in: enabledIds }, createdAt: { gte: campusDayStart(today), lt: campusDayStart(tomorrow) } },
      select: { quantityTotal: true, autoPricingEnabled: true, orders: { where: { status: "PICKED_UP" }, select: { quantity: true } } },
    }),
    db.campaignEvent.findMany({
      where: {
        endsAt: { gt: campusDayStart(today) },
        startsAt: { lt: campusDayStart(addDays(today, 8)) },
        OR: [{ diningHallId: null }, { diningHallId: { in: hallIds } }],
      },
      orderBy: { startsAt: "asc" },
      take: 8,
    }),
    Promise.all([
      db.dailyProduction.count({ where: { diningHallId: { in: hallIds }, producedOn: { gte: evaluationStart, lte: today } } }),
      db.dailyProduction.count({ where: { diningHallId: { in: hallIds }, producedOn: { gte: evaluationStart, lte: today }, recordedById: null } }),
    ]),
    db.modelVersion.findUnique({ where: { name: SURPLUS_MODEL_NAME }, select: { name: true, versionLabel: true, notes: true } }),
  ]);

  const estimator = new ImpactEstimator(factors);
  const factorFor = (category: FoodCategory) => estimator.lookupFactor(category, today)?.co2ePerKg ?? null;

  // Forecast rows of today and tomorrow, as written by the engine.
  const rows: ForecastRow[] = stored.flatMap((forecast) => {
    if (!forecast.category || forecast.predictedSurplusMeals === null) return [];
    const inputs = readInputs(forecast.inputs);
    const meals = forecast.predictedSurplusMeals;
    const kgPerMeal = inputs.kgPerMeal ?? (forecast.predictedSurplusKg && meals > 0 ? forecast.predictedSurplusKg / meals : DEFAULT_UNIT_WEIGHT_KG);
    return [{
      id: forecast.id,
      hallId: forecast.diningHallId,
      hallName: hallName.get(forecast.diningHallId) ?? "Dining hall",
      day: forecast.forecastDate,
      service: forecast.service,
      category: forecast.category,
      meals,
      low: forecast.lowerSurplusMeals ?? meals,
      high: forecast.upperSurplusMeals ?? meals,
      kg: forecast.predictedSurplusKg ?? round1(meals * kgPerMeal),
      kgPerMeal,
      reduction: forecast.recommendedPrepReduction ?? 0,
      risk: surplusRisk(meals, inputs.expectedPreparedMeals ?? 0),
      history: inputs.history,
      createdAt: forecast.createdAt,
      event: forecast.campaignEvent ? { name: forecast.campaignEvent.name, expectedAttendance: forecast.campaignEvent.expectedAttendance } : null,
      weather: forecast.weatherObservation
        ? { condition: forecast.weatherObservation.condition, temperatureC: forecast.weatherObservation.temperatureC, precipitationMm: forecast.weatherObservation.precipitationMm }
        : null,
      co2ePerKg: factorFor(forecast.category),
    }];
  });
  const todayRows = rows.filter((row) => row.day.getTime() === today.getTime());
  const tomorrowRows = rows.filter((row) => row.day.getTime() === tomorrow.getTime());

  // Walk-forward backtest of every series of the enabled halls.
  const evaluationDays = Array.from({ length: EVALUATION_DAYS }, (_, index) => addDays(evaluationStart, index));
  const accuracyRows: AccuracyRow[] = [];
  const pointsByHall = new Map<string, BacktestPoint[][]>();
  for (const hallId of enabledIds) {
    for (const series of seriesByHall.get(hallId)?.values() ?? []) {
      const points = backtestSeries(series.points, evaluationDays);
      pointsByHall.set(hallId, [...(pointsByHall.get(hallId) ?? []), points]);
      accuracyRows.push({ hallName: hallName.get(hallId) ?? "Dining hall", service: series.service, category: series.category, summary: summarizeAccuracy(points) });
    }
  }
  const allPoints = [...pointsByHall.values()].flat();

  const futureDay = (day: Date, kind: "today" | "tomorrow", dayRows: ForecastRow[]): ChartDay => ({
    key: dayKey(day),
    label: `${kind === "today" ? "Today" : "Tomorrow"}, ${formatDay(day)}`,
    tick: kind === "today" ? "Today" : "Tomorrow",
    actual: null,
    forecast: dayRows.length ? sum(dayRows.map((row) => row.meals)) : null,
    low: dayRows.length ? sum(dayRows.map((row) => row.low)) : null,
    high: dayRows.length ? sum(dayRows.map((row) => row.high)) : null,
    naive: null,
    kind,
  });
  const chart = [
    ...chartPastDays(allPoints, evaluationDays),
    futureDay(today, "today", todayRows),
    futureDay(tomorrow, "tomorrow", tomorrowRows),
  ];

  // Hall summaries.
  const lastLogged = new Map(lastLogs.map((row) => [row.diningHallId, row._max.producedOn]));
  const recentDays = Array.from({ length: 7 }, (_, index) => dayKey(addDays(today, -(index + 1))));
  const missingLogs = (series: Iterable<ProductionSeries>) => {
    let missing = 0;
    for (const { points } of series) {
      const loggedRecently = points.some((point) => point.day >= addDays(today, -28));
      if (!loggedRecently) continue;
      const logged = new Set(points.map((point) => dayKey(point.day)));
      const first = dayKey(points.reduce((min, point) => (point.day < min ? point.day : min), points[0].day));
      // Only days after the series started count as missing.
      missing += recentDays.filter((key) => key > first && !logged.has(key)).length;
    }
    return missing;
  };
  const hallSummaries: HallSummary[] = halls.map((hall) => {
    const hallTomorrow = tomorrowRows.filter((row) => row.hallId === hall.id);
    return {
      id: hall.id,
      name: hall.name,
      enabled: hall.surplusForecastEnabled,
      lastLoggedDay: lastLogged.get(hall.id) ?? null,
      missingLogs: missingLogs(seriesByHall.get(hall.id)?.values() ?? []),
      tomorrow: hallTomorrow.length
        ? {
            meals: sum(hallTomorrow.map((row) => row.meals)),
            low: sum(hallTomorrow.map((row) => row.low)),
            high: sum(hallTomorrow.map((row) => row.high)),
            reduction: sum(hallTomorrow.map((row) => row.reduction)),
            services: hallTomorrow.length,
          }
        : null,
      accuracy: summarizeAccuracy((pointsByHall.get(hall.id) ?? []).flat()),
    };
  });

  // Connections to the other modules (read-only).
  const freeKg = (filter: (type: RescueDestinationType) => boolean) => {
    const matching = destinations.filter((destination) => destination.active && filter(destination.type));
    if (matching.some((destination) => destination.capacityKg === null)) return null;
    return round1(sum(matching.map((destination) => destination.capacityKg ?? 0)));
  };
  const withFactor = tomorrowRows.filter((row) => row.co2ePerKg !== null);
  const reductionKg = sum(tomorrowRows.map((row) => row.reduction * row.kgPerMeal));
  const atStakeKg = sum(tomorrowRows.map((row) => row.kg));

  return {
    today,
    tomorrow,
    generatedAt: now,
    halls: hallSummaries,
    enabledHalls: enabledIds.length,
    todayRows,
    tomorrowRows,
    chart,
    accuracy: { overall: summarizeAccuracy(allPoints.flat()), rows: accuracyRows },
    connections: {
      closingBags: {
        listings: listings.length,
        portionsOffered: sum(listings.map((listing) => listing.quantityTotal)),
        portionsPickedUp: sum(listings.flatMap((listing) => listing.orders.map((order) => order.quantity))),
        autoPricedListings: listings.filter((listing) => listing.autoPricingEnabled).length,
      },
      rescue: {
        expectedKgToday: round1(sum(todayRows.map((row) => row.kg))),
        humanFreeKg: freeKg(isHumanDestination),
        compostFreeKg: freeKg((type) => !isHumanDestination(type)),
        destinations: destinations.map((destination) => ({ name: destination.name, type: destination.type, freeKg: destination.capacityKg })),
      },
      impact: {
        reductionMeals: sum(tomorrowRows.map((row) => row.reduction)),
        reductionKg: round1(reductionKg),
        reductionCo2eKg: round1(sum(withFactor.map((row) => row.reduction * row.kgPerMeal * row.co2ePerKg!))),
        atStakeKg: round1(atStakeKg),
        atStakeCo2eKg: round1(sum(withFactor.map((row) => row.kg * row.co2ePerKg!))),
        factorCoverage: tomorrowRows.length ? withFactor.length / tomorrowRows.length : null,
      },
    },
    upcomingEvents: events.map((event) => ({
      id: event.id,
      name: event.name,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      expectedAttendance: event.expectedAttendance,
      hallName: event.diningHallId ? hallName.get(event.diningHallId) ?? null : null,
      notes: event.notes,
    })),
    logs: { inView: logCounts[0], loadedWithoutRecorder: logCounts[1] },
    model,
  };
}

export type ForecastDayItem = {
  service: MealService;
  category: FoodCategory;
  meals: number;
  low: number;
  high: number;
  reduction: number;
  risk: SurplusRisk;
};

/**
 * The stored forecast of one campus day for the halls in scope, by service and
 * food. Halls that opted out are listed with enabled: false and no items. Used by
 * the publishing page summary and the chat assistant.
 */
export async function loadForecastDay(db: PrismaClient, hallIds: "ALL" | string[], day: Date) {
  const halls = await db.diningHall.findMany({
    where: hallIds === "ALL" ? {} : { id: { in: hallIds } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, surplusForecastEnabled: true },
  });
  const enabled = halls.filter((hall) => hall.surplusForecastEnabled).map((hall) => hall.id);
  const forecasts = enabled.length === 0 ? [] : await db.surplusForecast.findMany({
    where: { diningHallId: { in: enabled }, forecastDate: day, modelVersion: { is: { name: SURPLUS_MODEL_NAME } } },
    orderBy: [{ service: "asc" }, { category: "asc" }],
  });
  return halls.map((hall) => ({
    id: hall.id,
    name: hall.name,
    enabled: hall.surplusForecastEnabled,
    items: forecasts.flatMap((forecast): ForecastDayItem[] => {
      if (forecast.diningHallId !== hall.id || !forecast.category || forecast.predictedSurplusMeals === null) return [];
      const meals = forecast.predictedSurplusMeals;
      return [{
        service: forecast.service,
        category: forecast.category,
        meals,
        low: forecast.lowerSurplusMeals ?? meals,
        high: forecast.upperSurplusMeals ?? meals,
        reduction: forecast.recommendedPrepReduction ?? 0,
        risk: surplusRisk(meals, readInputs(forecast.inputs).expectedPreparedMeals ?? 0),
      }];
    }),
  }));
}

/** Today's forecast of one hall, for the summary on the publishing page; null when the hall opted out. */
export async function loadTodaySurplusSummary(db: PrismaClient, diningHallId: string, now = new Date()) {
  const [hall] = await loadForecastDay(db, [diningHallId], campusDay(now));
  if (!hall?.enabled) return null;
  return {
    meals: sum(hall.items.map((item) => item.meals)),
    low: sum(hall.items.map((item) => item.low)),
    high: sum(hall.items.map((item) => item.high)),
    items: hall.items,
  };
}

/** The production log of one hall for the last `days` days, newest first (staff page). */
export async function loadRecentProductionLogs(db: PrismaClient, diningHallId: string, today: Date, days: number) {
  const rows = await db.dailyProduction.findMany({
    where: { diningHallId, producedOn: { gte: addDays(today, -(days - 1)), lte: today } },
    orderBy: [{ producedOn: "desc" }, { service: "asc" }, { category: "asc" }],
    include: { recordedBy: { select: { name: true } } },
  });
  return rows.map((row) => ({
    id: row.id,
    day: row.producedOn,
    service: row.service,
    category: row.category,
    preparedMeals: row.preparedMeals,
    soldMeals: row.soldMeals,
    leftoverMeals: row.leftoverMeals,
    leftoverKg: row.leftoverKg,
    recordedBy: row.recordedBy?.name ?? null,
    updatedAt: row.updatedAt,
  }));
}
