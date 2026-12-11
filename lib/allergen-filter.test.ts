import test from "node:test";
import assert from "node:assert/strict";
import { allergenExclusionWhere } from "./allergen-filter";

test("excluding allergens hides only meals that list one of them (REQ-FUNC-009 AC4)", () => {
  // An empty allergen array means the catalog records none of the supported allergens,
  // so it is not filtered out: there is no isEmpty condition.
  assert.deepEqual(allergenExclusionWhere(["PEANUTS", "SOY"]), {
    food: { NOT: { allergens: { hasSome: ["PEANUTS", "SOY"] } } },
  });
});

test("no allergen filter when nothing is excluded", () => {
  assert.deepEqual(allergenExclusionWhere([]), {});
});
