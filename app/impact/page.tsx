import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import DashboardShell from "@/app/components/DashboardShell";
import { settleUnavailableOrders } from "@/lib/order-lifecycle";
import { getImpactReport } from "@/lib/sync";
import { displayTotal } from "@/lib/estimator";

export const dynamic = "force-dynamic";
const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export default async function ImpactPage() {
  const supervisor = await requireRole("SUPERVISOR");
  await settleUnavailableOrders();
  const diningHallId = supervisor.diningHallId ?? "";
  const [listings, report] = await Promise.all([
    prisma.listing.findMany({ where: { diningHallId }, include: { food: true, orders: true }, orderBy: { createdAt: "desc" } }),
    // Same report and method version as the overview page, so both show the same figures (D-6).
    getImpactReport(prisma, { diningHallId }),
  ]);
  const orders = listings.flatMap((listing) => listing.orders);
  const pickedUp = orders.filter((order) => order.status === "PICKED_UP");
  const impact = report.aggregates.ALL;
  const meals = impact.mealsRescued.total;
  const savings = impact.studentSavings.total;
  // Shown as "Unavailable", not 0 kg, when no pickup has an emission factor (REQ-FUNC-025).
  const co2Avoided = displayTotal(impact.co2Avoided);
  const co2Note = impact.co2Avoided.coverage === null
    ? `Impact Estimator ${report.methodVersion}; no pickups yet`
    : co2Avoided === null
      ? `Impact Estimator ${report.methodVersion}; emission factors are missing for these pickups`
      : `Impact Estimator ${report.methodVersion}; estimated for ${Math.round(impact.co2Avoided.coverage * 100)}% of pickups`;
  const recoveredValue = pickedUp.reduce((total, order) => total + order.finalPriceCents * order.quantity, 0);
  const week = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(); day.setHours(0, 0, 0, 0); day.setDate(day.getDate() - 6 + index);
    const count = pickedUp.filter((order) => order.pickedUpAt?.toDateString() === day.toDateString()).reduce((total, order) => total + order.quantity, 0);
    return { day, count };
  });
  const max = Math.max(1, ...week.map((entry) => entry.count));
  return <DashboardShell user={supervisor} active="impact">
    <section className="page-hero page-hero-green">
      <div className="page-hero-copy">
        <p className="eyebrow">STAFF REPORT</p>
        <h1>Impact Report</h1>
        <p className="subtitle">See how your dining hall turns surplus meals into community value.</p>
      </div>
    </section>
    <section className="stats-grid impact-stats"><article className="stat-card featured"><div className="stat-head"><span>Meals rescued</span><span className="stat-icon">✳</span></div><strong>{meals.toLocaleString()}</strong><div className="stat-caption">Confirmed student pickups</div></article><article className="stat-card"><div className="stat-head"><span>Student savings</span><span className="stat-icon">＄</span></div><strong>{money(Math.round(savings))}</strong><div className="stat-caption">Compared with regular menu prices</div></article><article className="stat-card"><div className="stat-head"><span>Food value recovered</span><span className="stat-icon">◈</span></div><strong>{money(recoveredValue)}</strong><div className="stat-caption">Revenue from picked up meals</div></article><article className="stat-card"><div className="stat-head"><span>Estimated CO₂ avoided</span><span className="stat-icon">♧</span></div><strong>{co2Avoided === null ? "Unavailable" : `${co2Avoided.toLocaleString("en-US", { maximumFractionDigits: 1 })} kg`}</strong><div className="stat-caption">{co2Note}</div></article></section>
    <section className="panel impact-report-panel"><div className="panel-heading"><div><h2>Meals rescued this week</h2><p>Counted when a staff member confirms pickup.</p></div><span className="period-select">Last 7 days</span></div><div className="bar-chart impact-chart" role="img" aria-label="Meals picked up each day this week">{week.map(({ day, count }) => <div className="bar-col" key={day.toISOString()}><span className="bar-value">{count}</span><div className="bar bar-highlight" style={{ height: `${Math.max(count ? 12 : 3, count / max * 100)}%` }}/><span className="bar-label">{day.toLocaleDateString("en-US", { weekday: "short" })}</span></div>)}</div></section>
    <section className="panel report-explainer"><span className="impact-badge">✳</span><div><h2>Why this report matters</h2><p>It helps staff members track meals students actually picked up, money saved by diners, and the estimated environmental benefit of serving surplus food instead of throwing it away. Counts update as pickup status is confirmed.</p></div></section>
  </DashboardShell>;
}
