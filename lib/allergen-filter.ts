import type { Allergen } from "@/app/generated/prisma/client";

/**
 * Listing filter for excluded allergens, shared by the marketplace (REQ-FUNC-009 AC4)
 * and the chat assistant (REQ-FUNC-019 AC4). An empty `Food.allergens` array means the
 * catalog records none of the supported allergens, so such meals stay eligible; only
 * meals that list an excluded allergen are hidden.
 */
export function allergenExclusionWhere(excluded: Allergen[]) {
  return excluded.length ? { food: { NOT: { allergens: { hasSome: excluded } } } } : {};
}
