// Regression tests for bugs found by the surplus engine bug hunt (2026-12-09).
// Run with: npx tsx --test lib/surplus-regression.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { parseDayKey, parseProductionEntry, forecastSurplus, type ProductionPoint } from "./surplus-forecast";
import { postLoginPath } from "./access-scope";

const TODAY = parseDayKey("2026-12-09")!;
const entry = (over: Partial<Record<string, string>> = {}) => ({
  producedOn: "2026-12-09", service: "DINNER", category: "COOKED_MEAT",
  preparedMeals: "90", soldMeals: "61", leftoverMeals: "", leftoverKg: "", ...over,
});
const parse = (over: Partial<Record<string, string>>) => parseProductionEntry(entry(over), TODAY);

test("B1 login: the next page cannot leave the site, even with tabs or line breaks", () => {
  for (const next of ["/\t/example.com", "/\n/example.com", "/\r/example.com", "/\\example.com", "//example.com", "https://example.com", "/ok\u0000"]) {
    assert.equal(postLoginPath("STUDENT", next), "/orders", JSON.stringify(next));
  }
  assert.equal(postLoginPath("STUDENT", "/orders?x=1#y"), "/orders?x=1#y");
});

test("B5 weight: only plain decimal numbers are accepted", () => {
  for (const raw of ["0x1A", "0b101", "0o17", "1e1", "+1", "-1", "-0", "NaN", "Infinity", "1,5", "1kg", ".5", "1."]) {
    assert.equal(parse({ leftoverKg: raw }).ok, false, raw);
  }
  assert.ok(parse({ leftoverKg: "13.75" }).ok);
  assert.ok(parse({ leftoverKg: "0" }).ok);
});

test("B6 weight: a tiny real weight is not stored as 0, and 0 kg does not count as weighed", () => {
  const tiny = parse({ preparedMeals: "10", soldMeals: "9", leftoverKg: "0.04" });
  assert.ok(tiny.ok);
  assert.equal(tiny.entry.leftoverKg, 0.1);

  const day = (value: string) => parseDayKey(value)!;
  const points: ProductionPoint[] = [
    { day: day("2026-12-02"), preparedMeals: 100, leftoverMeals: 20, leftoverKg: 10 },
    { day: day("2026-11-25"), preparedMeals: 100, leftoverMeals: 20, leftoverKg: 0 },
  ];
  assert.equal(forecastSurplus(points, TODAY)!.kgPerMeal, 0.5);
});
