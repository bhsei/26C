import type { Listing, PrismaClient } from "@/app/generated/prisma/client";

export type NewListing = {
  diningHallId: string;
  createdById: string;
  foodId: string;
  originalPriceCents: number;
  discountRate: number;
  autoPricingEnabled: boolean;
  quantityTotal: number;
  pickupWindowStart: Date;
  pickupWindowEnd: Date;
};

/**
 * Creates an ACTIVE listing unless the dining hall already has an ACTIVE listing of
 * the same food whose pickup window has not ended (invariant I-4).
 *
 * The duplicate check and the insert run in one transaction that first locks the
 * dining hall's row, so simultaneous submissions for the same hall run one after
 * the other and cannot both pass the check. Returns null when a duplicate exists.
 */
export async function createListingUnlessDuplicate(db: PrismaClient, input: NewListing, now = new Date()): Promise<Listing | null> {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "DiningHall" WHERE "id" = ${input.diningHallId} FOR UPDATE`;
    const duplicate = await tx.listing.findFirst({
      where: {
        diningHallId: input.diningHallId,
        foodId: input.foodId,
        status: "ACTIVE",
        pickupWindowEnd: { gt: now },
      },
      select: { id: true },
    });
    if (duplicate) return null;

    return tx.listing.create({
      data: {
        diningHallId: input.diningHallId,
        createdById: input.createdById,
        foodId: input.foodId,
        originalPriceCents: input.originalPriceCents,
        priceCents: Math.round((input.originalPriceCents * (100 - input.discountRate)) / 100),
        discountRate: input.discountRate,
        autoPricingEnabled: input.autoPricingEnabled,
        lastAutoPriceReviewAt: null,
        lastAutoPriceReason: input.autoPricingEnabled ? "Automatic discount enabled; waiting for the first review." : null,
        quantityTotal: input.quantityTotal,
        quantityRemaining: input.quantityTotal,
        pickupWindowStart: input.pickupWindowStart,
        pickupWindowEnd: input.pickupWindowEnd,
      },
    });
  });
}
