import type { Prisma, PrismaClient, RescueDispatch } from "@/app/generated/prisma/client";
import type { RescueDestinationCandidate } from "@/lib/rescue-routing";

// Database helpers for rescue routing. A dispatch references its listing through
// the nullable foreign key RescueDispatch.listingId (null only for seeded
// dispatches). The RESCUE_ROUTE_CREATED ListingEvent stays the audit record of
// the decision and also carries the units the dispatch took off the marketplace.

type Db = PrismaClient | Prisma.TransactionClient;

export const RESCUE_EVENT = {
  CREATED: "RESCUE_ROUTE_CREATED",
  NO_DESTINATION: "RESCUE_ROUTE_NO_DESTINATION",
  APPROVED: "RESCUE_ROUTE_APPROVED",
  COMPLETED: "RESCUE_ROUTE_COMPLETED",
  CANCELLED: "RESCUE_ROUTE_CANCELLED",
} as const;

export type RescueCreatedMetadata = {
  dispatchId: string;
  destinationId: string;
  destinationName: string;
  units: number;
  /** Units removed from an open listing's marketplace inventory (restored on cancel). */
  unitsWithdrawnFromSale: number;
  estimatedKg: number;
  dispatchStatus: "PLANNED" | "DISPATCHED";
  recommendationStatus: "RECOMMENDED" | "NO_FEASIBLE_DESTINATION";
  usedFallback: boolean;
  requiresApproval: boolean;
  reason: string;
  explanation: string;
  candidateDestinationIds: string[];
};

/** Window used to count kg already committed to a destination. */
const CAPACITY_WINDOW_MS = 24 * 60 * 60 * 1000;

/** Active destinations with capacity reduced by kg already planned/dispatched in the last 24 h. */
export async function loadRescueDestinations(db: Db, now: Date): Promise<RescueDestinationCandidate[]> {
  const [destinations, committed] = await Promise.all([
    db.rescueDestination.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    db.rescueDispatch.groupBy({
      by: ["destinationId"],
      where: { status: { in: ["PLANNED", "DISPATCHED"] }, dispatchedAt: { gte: new Date(now.getTime() - CAPACITY_WINDOW_MS) } },
      _sum: { kgRedistributed: true },
    }),
  ]);
  const committedKg = new Map(committed.map((row) => [row.destinationId, row._sum.kgRedistributed ?? 0]));

  return destinations.map((d) => ({
    id: d.id,
    name: d.name,
    type: d.type,
    address: d.address,
    capacityKg: d.capacityKg == null ? null : Math.max(0, d.capacityKg - (committedKg.get(d.id) ?? 0)),
    active: d.active,
  }));
}

function readCreatedMetadata(metadata: Prisma.JsonValue | null): RescueCreatedMetadata | null {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return null;
  const value = metadata as Record<string, unknown>;
  return typeof value.dispatchId === "string" ? (value as unknown as RescueCreatedMetadata) : null;
}

export type LinkedDispatch = RescueDispatch & { listingId: string; created: RescueCreatedMetadata };

/** Metadata of the RESCUE_ROUTE_CREATED events of the given listings, keyed by dispatch ID. */
async function createdMetadataByDispatch(db: Db, listingIds: string[]) {
  const events = await db.listingEvent.findMany({
    where: { listingId: { in: listingIds }, eventType: RESCUE_EVENT.CREATED },
  });
  const byDispatch = new Map<string, RescueCreatedMetadata>();
  for (const event of events) {
    const created = readCreatedMetadata(event.metadata);
    if (created) byDispatch.set(created.dispatchId, created);
  }
  return byDispatch;
}

/** Rescue dispatches created for the given listings, newest first. */
export async function getDispatchesForListings(db: Db, listingIds: string[]): Promise<LinkedDispatch[]> {
  if (listingIds.length === 0) return [];
  const dispatches = await db.rescueDispatch.findMany({
    where: { listingId: { in: listingIds } },
    orderBy: { createdAt: "desc" },
  });
  if (dispatches.length === 0) return [];
  const created = await createdMetadataByDispatch(db, listingIds);
  return dispatches.flatMap((dispatch) => {
    const metadata = created.get(dispatch.id);
    return dispatch.listingId && metadata ? [{ ...dispatch, listingId: dispatch.listingId, created: metadata }] : [];
  });
}

/** True when the listing already has a rescue dispatch that was not cancelled. */
export async function hasOpenRescueDispatch(db: Db, listingId: string) {
  const open = await db.rescueDispatch.count({ where: { listingId, status: { not: "CANCELLED" } } });
  return open > 0;
}

/** The listing a dispatch came from, with the metadata recorded at creation (seeded dispatches have none). */
export async function getDispatchLink(db: Db, dispatchId: string) {
  const dispatch = await db.rescueDispatch.findUnique({ where: { id: dispatchId }, select: { listingId: true } });
  if (!dispatch?.listingId) return null;
  const created = (await createdMetadataByDispatch(db, [dispatch.listingId])).get(dispatchId);
  return created ? { listingId: dispatch.listingId, created } : null;
}
