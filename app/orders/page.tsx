import Link from "next/link";
import prisma from "@/lib/prisma";
import { claimListing } from "@/app/actions";
import { getCurrentUser } from "@/lib/auth";
import DashboardShell from "@/app/components/DashboardShell";
import type { Allergen, FoodCategory } from "../generated/prisma/client";
import { settleUnavailableOrders } from "@/lib/order-lifecycle";
import { allergenExclusionWhere } from "@/lib/allergen-filter";

export const dynamic = "force-dynamic";
const COMMON_ALLERGENS = ["gluten", "milk", "eggs", "fish", "shellfish", "tree nuts", "peanuts", "wheat", "soy", "sesame"];
const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const time = (date: Date) => date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
// Decorative tile per food category (the catalog has no photos).
const CATEGORY_TILE: Record<FoodCategory | "NONE", { icon: string; tone: string; label: string }> = {
  COOKED_MEAT: { icon: "🍗", tone: "tone-warm", label: "Hot dish" },
  COOKED_VEGETARIAN: { icon: "🥗", tone: "tone-green", label: "Vegetarian" },
  FRESH_PRODUCE: { icon: "🍎", tone: "tone-green", label: "Fresh produce" },
  BAKERY_DELI: { icon: "🥐", tone: "tone-sand", label: "Bakery" },
  DAIRY_BASED: { icon: "🥛", tone: "tone-sky", label: "Dairy" },
  MIXED_FOOD: { icon: "🍱", tone: "tone-sky", label: "Meal box" },
  NONE: { icon: "🍱", tone: "tone-sky", label: "Meal box" },
};
const asList = (value: string | string[] | undefined) => value === undefined ? [] : Array.isArray(value) ? value : [value];
type SearchParams = Promise<{ hall?: string; avoid?: string | string[] }>;

export default async function OrdersPage({ searchParams }: { searchParams: SearchParams }) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  await settleUnavailableOrders();
  const avoided = asList(params.avoid).map((allergen) => allergen.toLowerCase()).filter((allergen) => COMMON_ALLERGENS.includes(allergen));
  const selectedHall = params.hall ?? "";
  const [halls, listings, student] = await Promise.all([
    prisma.diningHall.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.listing.findMany({
      where: { status: "ACTIVE", quantityRemaining: { gt: 0 }, pickupWindowEnd: { gt: new Date() }, ...(selectedHall ? { diningHallId: selectedHall } : {}), ...allergenExclusionWhere(avoided.map((value) => value.toUpperCase().replace(/[ -]+/g, "_") as Allergen)) },
      orderBy: { pickupWindowStart: "asc" }, include: { diningHall: true, food: true },
    }),
    user ? prisma.user.findUnique({ where: { id: user.id }, include: { orders: { take: 5, orderBy: { createdAt: "desc" }, include: { listing: { include: { diningHall: true, food: true } } } } } }) : Promise.resolve(null),
  ]);
  const maxDiscount = Math.max(0, ...listings.map((listing) => listing.discountRate));
  return <DashboardShell user={user} active="orders">
    <section className="page-hero">
      <div className="page-hero-copy">
        <p className="eyebrow">GOOD FOOD, GREAT VALUE</p>
        <h1>Tonight&rsquo;s second helpings</h1>
        <p className="subtitle">Fresh meals from campus dining halls, at a fraction of the price, before they go to waste.</p>
      </div>
      <ul className="page-hero-stats" aria-label="Today at a glance">
        <li><b>{listings.length}</b><span>meals available</span></li>
        <li><b>{halls.length}</b><span>dining halls</span></li>
        <li><b>{maxDiscount}%</b><span>best discount</span></li>
      </ul>
    </section>
    <form method="get" className="meal-finder" aria-label="Find a meal">
      <fieldset className="finder-group">
        <legend>Dining hall</legend>
        <div className="chip-row">
          <label className="chip"><input type="radio" name="hall" value="" defaultChecked={!selectedHall} /><span>All halls</span></label>
          {halls.map((hall) => <label key={hall.id} className="chip"><input type="radio" name="hall" value={hall.id} defaultChecked={selectedHall === hall.id} /><span>{hall.name}</span></label>)}
        </div>
      </fieldset>
      <fieldset className="finder-group">
        <legend>Hide meals containing</legend>
        <div className="chip-row">
          {COMMON_ALLERGENS.map((allergen) => <label key={allergen} className="chip chip-avoid"><input type="checkbox" name="avoid" value={allergen} defaultChecked={avoided.includes(allergen)} /><span>{allergen}</span></label>)}
        </div>
      </fieldset>
      <div className="finder-actions">
        <button type="submit" className="filter-button">Show meals</button>
        {(selectedHall || avoided.length > 0) && <Link href="/orders" className="clear-link">Clear filters</Link>}
      </div>
    </form>
    {student?.orders.length ? <section className="student-orders"><h2>Your reservations</h2>{student.orders.map((order) => <article key={order.id}><div><b>{order.listing.food.name} · {order.listing.diningHall.name}</b><p>Pickup {order.pickupWindowStart.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}–{order.pickupWindowEnd.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</p>{order.status === "EXPIRED" && <p className="order-alert" role="status">This meal expired before pickup. {order.refundedAt ? `A simulated refund of ${money(order.refundAmountCents ?? 0)} has been recorded for your order.` : "Payment was not completed, so no charge was made."}</p>}{order.status === "CANCELLED" && <p className="order-alert" role="status">This reservation was canceled. {order.refundedAt ? `A simulated refund of ${money(order.refundAmountCents ?? 0)} has been recorded for your order.` : "No payment was collected."}</p>}</div>{order.status === "PENDING_PAYMENT" ? <Link href={`/pay/${order.paymentRef}`} className="reserve-button">Complete payment</Link> : order.status === "RESERVED" ? order.pickupCode ? <span className="pickup-ticket"><small>Pickup code</small><code>{order.pickupCode}</code></span> : <span className="order-state">Pickup code pending</span> : order.status === "PICKED_UP" ? <span className="order-state status-picked">Picked up</span> : <span className={`order-state ${order.status === "EXPIRED" ? "status-expired" : "status-cancelled"}`}>{order.status === "EXPIRED" ? "Expired" : "Cancelled"}</span>}</article>)}</section> : null}
    <div className="section-title"><h2>Available now</h2><p>{listings.length ? `${listings.length} meal${listings.length > 1 ? "s" : ""} ready to be rescued` : "Nothing matches these filters"}</p></div>
    <section className="listing-grid">{listings.map((listing) => {
      const tile = CATEGORY_TILE[listing.food.category ?? "NONE"];
      const left = Math.round((listing.quantityRemaining / Math.max(1, listing.quantityTotal)) * 100);
      return <article key={listing.id} className="listing-card">
        <div className={`meal-tile ${tile.tone}`} aria-hidden="true"><span className="meal-icon">{tile.icon}</span><span className="discount-badge">−{listing.discountRate}%</span></div>
        <div className="listing-body">
          <p className="listing-kicker">{tile.label} · {listing.diningHall.name}</p>
          <h3>{listing.food.name}</h3>
          <p className="listing-description">{listing.food.description}</p>
          <div className="price-row"><b>{money(listing.priceCents)}</b><s>{money(listing.originalPriceCents)}</s></div>
          <div className="meta-chips"><span className="meta-chip">🕖 {time(listing.pickupWindowStart)}–{time(listing.pickupWindowEnd)}</span><span className="meta-chip">{listing.quantityRemaining} left</span></div>
          <div className="stock-meter" role="img" aria-label={`${listing.quantityRemaining} of ${listing.quantityTotal} portions left`}><span style={{ width: `${left}%` }} /></div>
          <p className="allergen-line">{listing.food.allergens.length ? <>Contains {listing.food.allergens.map((allergen) => <span key={allergen} className="allergen-chip">{allergen.toLowerCase().replace(/_/g, " ")}</span>)}</> : "No supported allergens listed in the catalog"}</p>
          {listing.autoPricingEnabled && <p className="listing-note">The price may drop further if demand is low.</p>}
          <p className="listing-note">Allergen data comes from the dining hall; ask staff if you have a severe allergy.</p>
        </div>
        <div className="listing-footer">{user ? <form action={claimListing}><input type="hidden" name="listingId" value={listing.id} /><button className="reserve-button" type="submit">Reserve meal</button></form> : <Link className="reserve-button" href="/login?next=%2Forders">Sign in to reserve</Link>}</div>
      </article>;
    })}{listings.length === 0 && <p className="empty-state">No meals match those filters right now. Try fewer allergen exclusions or another dining hall.</p>}</section>
    {!user && <div className="guest-login-bar"><div><b>Ready to claim a meal?</b><span>Sign in or create a student account to start reserving.</span></div><Link href="/login?next=%2Forders">Log in to order <span>→</span></Link></div>}
  </DashboardShell>;
}

