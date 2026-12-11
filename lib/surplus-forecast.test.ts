import test from "node:test";
import assert from "node:assert/strict";
// Run with: npx tsx --test lib/surplus-forecast.test.ts
import {
  addDays,
  backtestSeries,
  campusDay,
  campusDayStart,
  dayKey,
  forecastSurplus,
  median,
  parseDayKey,
  parseProductionEntry,
  seasonalNaive,
  summarizeAccuracy,
  surplusRisk,
  type ProductionPoint,
} from "./surplus-forecast";
import { DEFAULT_UNIT_WEIGHT_KG } from "./rescue-routing";

const day = (value: string) => parseDayKey(value)!;
const point = (value: string, leftoverMeals: number, preparedMeals = 100, leftoverKg: number | null = null): ProductionPoint => ({
  day: day(value),
  preparedMeals,
  leftoverMeals,
  leftoverKg,
});

// Tuesdays before Tuesday 2026-12-08, newest first: 12-01, 11-24, 11-17, 11-10.
const TARGET = day("2026-12-08");

test("campus days follow Beijing time, whatever the server's time zone", () => {
  // 17:30 UTC on Dec 8 is already 01:30 on Dec 9 in Beijing.
  assert.equal(dayKey(campusDay(new Date("2026-12-08T17:30:00Z"))), "2026-12-09");
  assert.equal(dayKey(campusDay(new Date("2026-12-08T15:59:00Z"))), "2026-12-08");
  // The Beijing day Dec 9 starts at 16:00 UTC on Dec 8.
  assert.equal(campusDayStart(day("2026-12-09")).toISOString(), "2026-12-08T16:00:00.000Z");
});

test("day keys round-trip and reject impossible dates", () => {
  assert.equal(dayKey(day("2026-12-09")), "2026-12-09");
  assert.equal(parseDayKey("2026-02-30"), null);
  assert.equal(parseDayKey("9 Dec 2026"), null);
  assert.equal(dayKey(addDays(day("2026-12-31"), 1)), "2027-01-01");
});

test("the forecast is the median of the same weekday in the previous four weeks, with its range", () => {
  const points = [
    point("2026-12-01", 20),
    point("2026-11-24", 26),
    point("2026-11-17", 14),
    point("2026-11-10", 24),
    // Other weekdays and older weeks are ignored.
    point("2026-12-07", 90),
    point("2026-11-03", 90),
  ];
  const forecast = forecastSurplus(points, TARGET)!;
  assert.equal(forecast.predictedMeals, 22, "median of 14, 20, 24, 26 = (20 + 24) / 2");
  assert.equal(forecast.lowMeals, 14);
  assert.equal(forecast.highMeals, 26);
  assert.equal(forecast.recommendedPrepReduction, 14, "the reduction is the lowest leftover in the history");
  assert.deepEqual(forecast.history.map((entry) => entry.day), ["2026-12-01", "2026-11-24", "2026-11-17", "2026-11-10"]);
});

test("one mistyped week does not drag the forecast (median, not mean)", () => {
  // 450 leftover of 900 prepared was a typo for 45 of 90; the mean would be 157 and HIGH risk.
  const forecast = forecastSurplus([point("2026-12-01", 450, 900), point("2026-11-24", 10), point("2026-11-17", 10)], TARGET)!;
  assert.equal(forecast.predictedMeals, 10);
  assert.equal(forecast.expectedPreparedMeals, 100);
  assert.equal(forecast.risk, "MEDIUM");
  assert.equal(forecast.highMeals, 450, "the range still shows the outlier, so staff can spot it");
});

test("median of odd and even counts", () => {
  assert.equal(median([3]), 3);
  assert.equal(median([9, 1, 5]), 5);
  assert.equal(median([1, 2, 3, 10]), 2.5);
  assert.ok(Number.isNaN(median([])));
});

test("no forecast with fewer than two same-weekday records", () => {
  assert.equal(forecastSurplus([point("2026-12-01", 20)], TARGET), null);
  assert.ok(forecastSurplus([point("2026-12-01", 20), point("2026-11-17", 10)], TARGET), "two of four weeks are enough");
});

test("the forecast never uses the target day or later records", () => {
  const points = [point("2026-12-01", 10), point("2026-11-24", 10), point("2026-12-08", 99), point("2026-12-15", 99)];
  assert.equal(forecastSurplus(points, TARGET)!.predictedMeals, 10);
});

test("kilograms use the weighed leftovers of the history, else the default meal weight", () => {
  const weighed = forecastSurplus([point("2026-12-01", 20, 100, 11), point("2026-11-24", 20, 100, 11)], TARGET)!;
  assert.equal(weighed.kgBasis, "HISTORY");
  assert.equal(weighed.kgPerMeal, 0.55);
  assert.equal(weighed.predictedKg, 11);

  const unweighed = forecastSurplus([point("2026-12-01", 20), point("2026-11-24", 20)], TARGET)!;
  assert.equal(unweighed.kgBasis, "DEFAULT_WEIGHT");
  assert.equal(unweighed.kgPerMeal, DEFAULT_UNIT_WEIGHT_KG);
});

test("risk compares expected leftovers with expected prepared meals", () => {
  assert.equal(surplusRisk(25, 100), "HIGH");
  assert.equal(surplusRisk(8, 30), "MEDIUM", "a high share of a small number is not an alert");
  assert.equal(surplusRisk(12, 100), "MEDIUM");
  assert.equal(surplusRisk(5, 100), "LOW");
  assert.equal(surplusRisk(0, 0), "LOW");
});

test("the naive comparison is the same weekday last week", () => {
  assert.equal(seasonalNaive([point("2026-12-01", 17)], TARGET), 17);
  assert.equal(seasonalNaive([point("2026-11-24", 17)], TARGET), null);
});

test("the backtest compares both forecasts on the same held-out days", () => {
  // Five constant Tuesdays and a sixth with a jump.
  const points = [
    point("2026-11-03", 10),
    point("2026-11-10", 10),
    point("2026-11-17", 10),
    point("2026-11-24", 10),
    point("2026-12-01", 10),
    point("2026-12-08", 30),
  ];
  const days = ["2026-11-24", "2026-12-01", "2026-12-08", "2026-12-09"].map(day);
  const backtest = backtestSeries(points, days);
  assert.equal(backtest.length, 3, "days without a log are skipped");
  const summary = summarizeAccuracy(backtest);
  assert.equal(summary.comparedDays, 3);
  assert.equal(summary.baselineMae, 6.7); // errors 0, 0, 20
  assert.equal(summary.naiveMae, 6.7);
  assert.equal(summary.rangeCoverage, 2 / 3);
  assert.deepEqual(summarizeAccuracy([]), { comparedDays: 0, baselineMae: null, naiveMae: null, rangeCoverage: null });
});

const entry = (over: Partial<Record<string, string>> = {}) => ({
  producedOn: "2026-12-09",
  service: "DINNER",
  category: "COOKED_MEAT",
  preparedMeals: "90",
  soldMeals: "61",
  leftoverMeals: "",
  leftoverKg: "",
  ...over,
});
const TODAY = day("2026-12-09");

test("a blank leftover is prepared minus sold; the weight is optional", () => {
  const result = parseProductionEntry(entry(), TODAY);
  assert.ok(result.ok);
  assert.equal(result.entry.leftoverMeals, 29);
  assert.equal(result.entry.leftoverKg, null);
  const weighed = parseProductionEntry(entry({ leftoverMeals: "25", leftoverKg: "13.75" }), TODAY);
  assert.ok(weighed.ok);
  assert.equal(weighed.entry.leftoverMeals, 25, "fewer than prepared minus sold is allowed (staff meals, discards)");
  assert.equal(weighed.entry.leftoverKg, 13.8);
});

test("production entries outside the rules are rejected with a reason", () => {
  const error = (over: Partial<Record<string, string>>) => {
    const result = parseProductionEntry(entry(over), TODAY);
    return result.ok ? null : result.error;
  };
  assert.equal(error({ producedOn: "2026-12-10" }), "date", "no future days");
  assert.equal(error({ producedOn: "2026-11-25" }), "date", "older than the 14-day window");
  assert.equal(error({ producedOn: "2026-11-26" }), null, "the 14th day back is still accepted");
  assert.equal(error({ service: "BREAKFAST" }), "service");
  assert.equal(error({ category: "" }), "category");
  assert.equal(error({ preparedMeals: "0" }), "prepared");
  assert.equal(error({ preparedMeals: "12.5" }), "prepared");
  assert.equal(error({ soldMeals: "91" }), "sold");
  assert.equal(error({ leftoverMeals: "30" }), "leftover", "sold plus leftover cannot exceed prepared");
  assert.equal(error({ leftoverKg: "-1" }), "weight");
  assert.equal(error({ leftoverKg: "290" }), "weight", "grams typed as kilograms are caught");
  assert.equal(error({ soldMeals: "90", leftoverKg: "1" }), "weight", "no weight without leftovers");
});
