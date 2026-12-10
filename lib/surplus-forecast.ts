import type { FoodCategory, MealService } from "@/app/generated/prisma/client";
import { DEFAULT_UNIT_WEIGHT_KG } from "./rescue-routing";

// Predictive surplus engine, baseline v2 (REQ-FUNC-021). Pure functions: no
// database access, so the method can be unit-tested and replayed for evaluation.
// The database layer is lib/surplus-engine.ts.
//
// Method ("seasonal moving median"): the expected surplus of one service (lunch
// or dinner) of one food category at one dining hall on a day is the median
// leftover of the same service and category on the same weekday in the previous
// four weeks. v2 uses the median instead of the mean of v1, so one mistyped log
// (900 instead of 90) does not drag the forecast with it once 3 or more weeks exist. The range is the lowest and highest of those leftovers. The
// advisory prep reduction is the lowest one: in each of those weeks at least that
// many meals were left over. It is a statistical baseline, not a trained model.
// It is evaluated against the "seasonal naive" forecast (same weekday last week).

export const SURPLUS_MODEL_NAME = "surplus-baseline-v2";
export const SURPLUS_MODEL_FAMILY = "surplus-forecast";
export const SURPLUS_MODEL_LABEL = "v2.0";
export const SURPLUS_METHOD = "seasonal-moving-median";
export const SURPLUS_MODEL_NOTES =
  "Seasonal moving median: median leftover of the same service, food category, and weekday over the previous 4 weeks " +
  "(at least 2 needed). Range = lowest to highest of those weeks; advisory prep reduction = the lowest. " +
  "Weather and campus events are shown as context only and do not change the number.";

/** Weeks of same-weekday history the forecast is based on. */
export const HISTORY_WEEKS = 4;
/** Fewer same-weekday records than this: no forecast ("not enough history"). */
export const MIN_HISTORY_WEEKS = 2;
/** Days of backtest shown on the dashboards. */
export const EVALUATION_DAYS = 28;
/** Staff may log or correct the production of today and of the 13 days before. */
export const PRODUCTION_LOG_WINDOW_DAYS = 14;
/** Expected leftover as a share of the expected prepared meals, for each risk level. */
export const HIGH_RISK_SHARE = 0.2;
export const MEDIUM_RISK_SHARE = 0.1;
/** A high-risk alert also needs at least this many expected leftover meals. */
export const MIN_ALERT_MEALS = 10;
/** Dining-hall days follow the campus calendar (Beihang, no daylight saving time). */
export const CAMPUS_TIME_ZONE = "Asia/Shanghai";

export const MEAL_SERVICES: readonly MealService[] = ["LUNCH", "DINNER"];
export const FOOD_CATEGORIES: readonly FoodCategory[] = [
  "COOKED_MEAT",
  "COOKED_VEGETARIAN",
  "FRESH_PRODUCE",
  "BAKERY_DELI",
  "DAIRY_BASED",
  "MIXED_FOOD",
];
export const serviceLabel: Record<MealService, string> = { LUNCH: "Lunch", DINNER: "Dinner" };
export const categoryLabel: Record<FoodCategory, string> = {
  COOKED_MEAT: "Cooked meat",
  COOKED_VEGETARIAN: "Cooked vegetarian",
  FRESH_PRODUCE: "Fresh produce",
  BAKERY_DELI: "Bakery and deli",
  DAIRY_BASED: "Dairy-based",
  MIXED_FOOD: "Mixed food",
};

// ---------------------------------------------------------------------------
// Day keys. A day is stored as the campus calendar date at 00:00 UTC, so a date
// input ("2026-12-09") and the stored value agree whatever the server's time zone.
// ---------------------------------------------------------------------------

export const DAY_MS = 24 * 60 * 60 * 1000;

function wallClock(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour"), minute: get("minute"), second: get("second") };
}

/** The campus calendar date of an instant, as a day key (00:00 UTC of that date). */
export function campusDay(instant: Date, timeZone = CAMPUS_TIME_ZONE): Date {
  const { year, month, day } = wallClock(instant, timeZone);
  return new Date(Date.UTC(year, month - 1, day));
}

/** The instant a campus day begins (for Beijing, 16:00 UTC of the day before). */
export function campusDayStart(day: Date, timeZone = CAMPUS_TIME_ZONE): Date {
  const offset = (instant: Date) => {
    const w = wallClock(instant, timeZone);
    return Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second) - Math.floor(instant.getTime() / 1000) * 1000;
  };
  const guess = new Date(day.getTime() - offset(day));
  return new Date(day.getTime() - offset(guess));
}

export function addDays(day: Date, days: number): Date {
  return new Date(day.getTime() + days * DAY_MS);
}

/** "YYYY-MM-DD" of a day key. */
export function dayKey(day: Date): string {
  return day.toISOString().slice(0, 10);
}

/** Parses "YYYY-MM-DD" into a day key; null for anything else, including 2026-02-30. */
export function parseDayKey(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const day = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(day.getTime()) || dayKey(day) !== value ? null : day;
}

/** Formats a day key as its calendar date (never shifted by the server's time zone). */
export function formatDay(day: Date, options: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }): string {
  return day.toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
}

// ---------------------------------------------------------------------------
// Forecast
// ---------------------------------------------------------------------------

/** One logged service of one series (hall, food category, meal service). */
export type ProductionPoint = {
  day: Date;
  preparedMeals: number;
  leftoverMeals: number;
  leftoverKg: number | null;
};

export type SurplusRisk = "HIGH" | "MEDIUM" | "LOW";

export interface SurplusForecastResult {
  targetDay: Date;
  /** Expected leftover meals (rounded median of the history). */
  predictedMeals: number;
  lowMeals: number;
  highMeals: number;
  /** Advisory: meals the hall could prepare fewer (the lowest leftover in the history). */
  recommendedPrepReduction: number;
  predictedKg: number;
  kgPerMeal: number;
  /** Where kgPerMeal comes from: the weighed leftovers of the history, or the default meal weight. */
  kgBasis: "HISTORY" | "DEFAULT_WEIGHT";
  expectedPreparedMeals: number;
  /** predictedMeals / expectedPreparedMeals, 0 when nothing is prepared. */
  surplusShare: number;
  risk: SurplusRisk;
  /** The data used: the same-weekday records the median is taken over, newest first. */
  history: Array<{ day: string; preparedMeals: number; leftoverMeals: number }>;
}

const round1 = (value: number) => Math.round(value * 10) / 10;

/** The median: the middle value, or the mean of the two middle values of an even count. */
export function median(values: readonly number[]): number {
  if (values.length === 0) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function surplusRisk(predictedMeals: number, expectedPreparedMeals: number): SurplusRisk {
  if (predictedMeals <= 0 || expectedPreparedMeals <= 0) return "LOW";
  const share = predictedMeals / expectedPreparedMeals;
  if (share >= HIGH_RISK_SHARE && predictedMeals >= MIN_ALERT_MEALS) return "HIGH";
  if (share >= MEDIUM_RISK_SHARE) return "MEDIUM";
  return "LOW";
}

/** Same-weekday records of the previous HISTORY_WEEKS weeks, newest first. */
export function sameWeekdayHistory(points: readonly ProductionPoint[], targetDay: Date): ProductionPoint[] {
  const byDay = new Map(points.map((point) => [dayKey(point.day), point]));
  const history: ProductionPoint[] = [];
  for (let week = 1; week <= HISTORY_WEEKS; week++) {
    const point = byDay.get(dayKey(addDays(targetDay, -7 * week)));
    if (point) history.push(point);
  }
  return history;
}

/**
 * The baseline forecast for one series on targetDay, or null when fewer than
 * MIN_HISTORY_WEEKS same-weekday records exist. Only records strictly before
 * targetDay are used (they are 7, 14, 21, and 28 days earlier).
 */
export function forecastSurplus(points: readonly ProductionPoint[], targetDay: Date): SurplusForecastResult | null {
  const history = sameWeekdayHistory(points, targetDay);
  if (history.length < MIN_HISTORY_WEEKS) return null;

  const leftovers = history.map((point) => Math.max(0, point.leftoverMeals));
  const predictedMeals = Math.round(median(leftovers));
  const lowMeals = Math.min(...leftovers);
  const highMeals = Math.max(...leftovers);
  const expectedPreparedMeals = Math.round(median(history.map((point) => point.preparedMeals)));

  const weighed = history.filter((point) => point.leftoverKg != null && point.leftoverKg > 0 && point.leftoverMeals > 0);
  const weighedMeals = weighed.reduce((sum, point) => sum + point.leftoverMeals, 0);
  const weighedKg = weighed.reduce((sum, point) => sum + (point.leftoverKg ?? 0), 0);
  const kgFromHistory = weighedMeals > 0 && weighedKg > 0 ? weighedKg / weighedMeals : null;
  const kgPerMeal = kgFromHistory ?? DEFAULT_UNIT_WEIGHT_KG;

  return {
    targetDay,
    predictedMeals,
    lowMeals,
    highMeals,
    recommendedPrepReduction: lowMeals,
    predictedKg: round1(predictedMeals * kgPerMeal),
    kgPerMeal: Math.round(kgPerMeal * 1000) / 1000,
    kgBasis: kgFromHistory === null ? "DEFAULT_WEIGHT" : "HISTORY",
    expectedPreparedMeals,
    surplusShare: expectedPreparedMeals > 0 ? predictedMeals / expectedPreparedMeals : 0,
    risk: surplusRisk(predictedMeals, expectedPreparedMeals),
    history: history.map((point) => ({ day: dayKey(point.day), preparedMeals: point.preparedMeals, leftoverMeals: point.leftoverMeals })),
  };
}

/** The comparison forecast: the leftover of the same weekday last week, or null. */
export function seasonalNaive(points: readonly ProductionPoint[], targetDay: Date): number | null {
  const lastWeek = dayKey(addDays(targetDay, -7));
  const point = points.find((candidate) => dayKey(candidate.day) === lastWeek);
  return point ? Math.max(0, point.leftoverMeals) : null;
}

// ---------------------------------------------------------------------------
// Evaluation on held-out days (REQ-FUNC-021 AC4, AC5)
// ---------------------------------------------------------------------------

export interface BacktestPoint {
  day: Date;
  actual: number;
  forecast: number | null;
  low: number | null;
  high: number | null;
  naive: number | null;
}

/**
 * Walk-forward backtest: for each logged day in `days`, the forecast that the
 * method would have made, using only the records before that day.
 */
export function backtestSeries(points: readonly ProductionPoint[], days: readonly Date[]): BacktestPoint[] {
  const byDay = new Map(points.map((point) => [dayKey(point.day), point]));
  const result: BacktestPoint[] = [];
  for (const day of days) {
    const actual = byDay.get(dayKey(day));
    if (!actual) continue;
    const forecast = forecastSurplus(points, day);
    result.push({
      day,
      actual: Math.max(0, actual.leftoverMeals),
      forecast: forecast?.predictedMeals ?? null,
      low: forecast?.lowMeals ?? null,
      high: forecast?.highMeals ?? null,
      naive: seasonalNaive(points, day),
    });
  }
  return result;
}

export interface AccuracySummary {
  /** Days on which both the baseline and the naive forecast exist (the compared set). */
  comparedDays: number;
  /** Mean absolute error, in meals, of the baseline and of the naive forecast on the compared days. */
  baselineMae: number | null;
  naiveMae: number | null;
  /** Share of baseline forecasts whose range contained the actual leftover. */
  rangeCoverage: number | null;
}

export function summarizeAccuracy(points: readonly BacktestPoint[]): AccuracySummary {
  const compared = points.filter((point) => point.forecast !== null && point.naive !== null);
  if (compared.length === 0) return { comparedDays: 0, baselineMae: null, naiveMae: null, rangeCoverage: null };
  const mae = (pick: (point: BacktestPoint) => number) =>
    round1(compared.reduce((sum, point) => sum + Math.abs(pick(point) - point.actual), 0) / compared.length);
  const covered = compared.filter((point) => point.low !== null && point.high !== null && point.actual >= point.low && point.actual <= point.high);
  return {
    comparedDays: compared.length,
    baselineMae: mae((point) => point.forecast!),
    naiveMae: mae((point) => point.naive!),
    rangeCoverage: covered.length / compared.length,
  };
}

// ---------------------------------------------------------------------------
// Daily production log entry (REQ-FUNC-027)
// ---------------------------------------------------------------------------

export type ProductionEntryInput = {
  producedOn: string;
  service: string;
  category: string;
  preparedMeals: string;
  soldMeals: string;
  leftoverMeals: string;
  leftoverKg: string;
};

export type ProductionEntry = {
  producedOn: Date;
  service: MealService;
  category: FoodCategory;
  preparedMeals: number;
  soldMeals: number;
  leftoverMeals: number;
  leftoverKg: number | null;
};

export type ProductionEntryError = "date" | "service" | "category" | "prepared" | "sold" | "leftover" | "weight";

export const productionEntryErrors: Record<ProductionEntryError, string> = {
  date: `Choose today or one of the ${PRODUCTION_LOG_WINDOW_DAYS - 1} days before it.`,
  service: "Choose lunch or dinner.",
  category: "Choose a food category.",
  prepared: "Prepared meals must be a whole number from 1 to 5,000.",
  sold: "Sold meals must be a whole number from 0 up to the prepared meals.",
  leftover: "Leftover meals must be a whole number, and sold plus leftover cannot exceed prepared.",
  weight: "Leftover weight must be between 0 and 2 kg per leftover meal (and 0 when nothing was left over).",
};

const MAX_MEALS = 5000;
const MAX_KG_PER_MEAL = 2;

function wholeNumber(raw: string): number | null {
  const value = raw.trim();
  if (!/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

/**
 * Validates one production log entry. A blank leftover means "prepared minus
 * sold"; it can be lower when meals were eaten by staff or discarded during
 * service. The weight is optional (weighed at the end of service).
 */
export function parseProductionEntry(input: ProductionEntryInput, today: Date):
  | { ok: true; entry: ProductionEntry }
  | { ok: false; error: ProductionEntryError } {
  const producedOn = parseDayKey(input.producedOn.trim());
  const earliest = addDays(today, -(PRODUCTION_LOG_WINDOW_DAYS - 1));
  if (!producedOn || producedOn > today || producedOn < earliest) return { ok: false, error: "date" };
  if (!MEAL_SERVICES.includes(input.service as MealService)) return { ok: false, error: "service" };
  if (!FOOD_CATEGORIES.includes(input.category as FoodCategory)) return { ok: false, error: "category" };

  const preparedMeals = wholeNumber(input.preparedMeals);
  if (preparedMeals === null || preparedMeals < 1 || preparedMeals > MAX_MEALS) return { ok: false, error: "prepared" };
  const soldMeals = wholeNumber(input.soldMeals);
  if (soldMeals === null || soldMeals > preparedMeals) return { ok: false, error: "sold" };
  const leftoverMeals = input.leftoverMeals.trim() === "" ? preparedMeals - soldMeals : wholeNumber(input.leftoverMeals);
  if (leftoverMeals === null || soldMeals + leftoverMeals > preparedMeals) return { ok: false, error: "leftover" };

  let leftoverKg: number | null = null;
  if (input.leftoverKg.trim() !== "") {
    const raw = input.leftoverKg.trim();
    const kg = /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : NaN; // no "0x1A", "1e1", or signs
    if (!Number.isFinite(kg) || kg < 0 || kg > leftoverMeals * MAX_KG_PER_MEAL) return { ok: false, error: "weight" };
    // A real weight never rounds down to "not weighed": keep at least 0.1 kg.
    leftoverKg = kg > 0 ? Math.max(0.1, round1(kg)) : 0;
  }

  return {
    ok: true,
    entry: {
      producedOn,
      service: input.service as MealService,
      category: input.category as FoodCategory,
      preparedMeals,
      soldMeals,
      leftoverMeals,
      leftoverKg,
    },
  };
}
