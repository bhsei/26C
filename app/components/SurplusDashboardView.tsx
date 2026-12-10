import Link from "next/link";
import SurplusChart from "@/app/components/SurplusChart";
import type { ForecastRow, SurplusDashboard } from "@/lib/surplus-dashboard";
import type { SurplusRisk } from "@/lib/surplus-forecast";
import {
  CAMPUS_TIME_ZONE,
  EVALUATION_DAYS,
  HIGH_RISK_SHARE,
  HISTORY_WEEKS,
  MIN_ALERT_MEALS,
  MIN_HISTORY_WEEKS,
  categoryLabel,
  formatDay,
  serviceLabel,
} from "@/lib/surplus-forecast";

// The surplus dashboard shared by the campus dashboard (/admin, scope "campus")
// and a hall's forecast page (/forecast, scope "hall"). Server component; the
// only client part is the chart.

const RISK: Record<SurplusRisk, { label: string; icon: string; className: string }> = {
  HIGH: { label: "High", icon: "▲", className: "risk-high" },
  MEDIUM: { label: "Medium", icon: "●", className: "risk-medium" },
  LOW: { label: "Low", icon: "▼", className: "risk-low" },
};

const kg = (value: number | null) => (value === null ? "no limit" : `${value.toLocaleString("en-US", { maximumFractionDigits: 1 })} kg`);
const meals = (value: number) => value.toLocaleString("en-US");
const percent = (value: number | null) => (value === null ? "—" : `${Math.round(value * 100)}%`);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/** "Wed, Dec 9, 6:30 PM–9:00 PM", or "Sun, Dec 13 – Sat, Dec 19" for an event of a day or more (campus time). */
function eventWhen(event: { startsAt: Date; endsAt: Date }) {
  const date = (value: Date) => value.toLocaleDateString("en-US", { timeZone: CAMPUS_TIME_ZONE, weekday: "short", month: "short", day: "numeric" });
  const time = (value: Date) => value.toLocaleTimeString("en-US", { timeZone: CAMPUS_TIME_ZONE, hour: "numeric", minute: "2-digit" });
  if (event.endsAt.getTime() - event.startsAt.getTime() >= 24 * 60 * 60 * 1000) {
    return `${date(event.startsAt)} – ${date(new Date(event.endsAt.getTime() - 1))}`;
  }
  return `${date(event.startsAt)}, ${time(event.startsAt)}–${time(event.endsAt)}`;
}

export function RiskBadge({ risk }: { risk: SurplusRisk }) {
  const { label, icon, className } = RISK[risk];
  return <span className={`risk-badge ${className}`}><span aria-hidden="true">{icon}</span>{label}</span>;
}

function context(row: ForecastRow) {
  const parts: string[] = [];
  if (row.event) parts.push(`Event: ${row.event.name}${row.event.expectedAttendance ? ` (~${row.event.expectedAttendance} people)` : ""}`);
  if (row.weather) {
    const rain = row.weather.precipitationMm ? `, ${row.weather.precipitationMm} mm` : "";
    const temperature = row.weather.temperatureC !== null ? `, ${row.weather.temperatureC} °C` : "";
    parts.push(`Latest weather: ${row.weather.condition ?? "unknown"}${rain}${temperature}`);
  }
  return parts;
}

function ForecastTable({ rows, scope }: { rows: ForecastRow[]; scope: "campus" | "hall" }) {
  return (
    <div className="table-wrap">
      <table className="surplus-table">
        <thead>
          <tr>
            {scope === "campus" && <th>DINING HALL</th>}
            <th>SERVICE</th><th>FOOD</th><th>EXPECTED LEFTOVERS</th><th>RISK</th><th>PREP SUGGESTION</th><th>CONTEXT</th><th>BASED ON</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {scope === "campus" && <td className="strong-cell">{row.hallName}</td>}
              <td>{serviceLabel[row.service]}</td>
              <td>{categoryLabel[row.category]}</td>
              <td className="numeric"><b>~{meals(row.meals)}</b> meals<br /><small>range {row.low}–{row.high} · ≈{row.kg} kg</small></td>
              <td><RiskBadge risk={row.risk} /></td>
              <td>{row.reduction > 0 ? <>Prepare up to <b>{row.reduction}</b> fewer</> : "No change"}</td>
              <td>{context(row).length ? context(row).map((line) => <span key={line} className="context-line">{line}</span>) : <small>None recorded</small>}</td>
              <td><small>{row.history.length} previous {formatDay(row.day, { weekday: "long" })}s: {row.history.map((entry) => entry.leftoverMeals).join(", ")}</small></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SurplusDashboardView({ dashboard, scope }: { dashboard: SurplusDashboard; scope: "campus" | "hall" }) {
  const { tomorrowRows, todayRows, connections, accuracy } = dashboard;
  const tomorrowMeals = sum(tomorrowRows.map((row) => row.meals));
  const tomorrowLow = sum(tomorrowRows.map((row) => row.low));
  const tomorrowHigh = sum(tomorrowRows.map((row) => row.high));
  const todayMeals = sum(todayRows.map((row) => row.meals));
  const highToday = todayRows.filter((row) => row.risk === "HIGH");
  const rescue = connections.rescue;
  const rescueShare = rescue.humanFreeKg ? Math.min(1, rescue.expectedKgToday / rescue.humanFreeKg) : 0;
  const rescueTight = rescue.humanFreeKg !== null && rescue.expectedKgToday > rescue.humanFreeKg;
  const hasHistory = dashboard.chart.some((day) => day.actual !== null);

  return (
    <>
      {dashboard.logs.loadedWithoutRecorder > 0 && (
        <p className="surplus-notice">
          <span aria-hidden="true">ⓘ</span>
          <span>
            <b>Demo data.</b> {dashboard.logs.loadedWithoutRecorder} of the {dashboard.logs.inView} production logs of the last {EVALUATION_DAYS} days in this view were loaded by the seed (synthetic), not entered by staff. The accuracy figures show how the evaluation works, not how accurate the method would be for a real dining hall.
          </span>
        </p>
      )}

      <section className="stats-grid" aria-label="Forecast summary">
        <article className="stat-card featured">
          <div className="stat-head"><span>Expected leftovers tomorrow</span><span className="stat-icon">◔</span></div>
          <strong>{tomorrowRows.length ? `~${meals(tomorrowMeals)}` : "—"}</strong>
          <div className="stat-caption">
            {tomorrowRows.length
              ? `${formatDay(dashboard.tomorrow)} · range ${meals(tomorrowLow)}–${meals(tomorrowHigh)} meals across ${tomorrowRows.length} services`
              : `No forecast yet: each service needs at least ${MIN_HISTORY_WEEKS} weeks of logs.`}
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-head"><span>Suggested prep reduction</span><span className="stat-icon green">▼</span></div>
          <strong>{meals(connections.impact.reductionMeals)} meals</strong>
          <div className="stat-caption">≈ {kg(connections.impact.reductionKg)} of food and {kg(connections.impact.reductionCo2eKg)} CO₂e never produced. A suggestion: staff decide.</div>
        </article>
        <article className="stat-card">
          <div className="stat-head"><span>Forecast error, last {EVALUATION_DAYS} days</span><span className="stat-icon purple">±</span></div>
          <strong>{accuracy.overall.baselineMae === null ? "—" : `${accuracy.overall.baselineMae} meals`}</strong>
          <div className="stat-caption">
            {accuracy.overall.baselineMae === null
              ? "Not enough logged days to evaluate yet."
              : `Average miss per service. Same weekday last week misses by ${accuracy.overall.naiveMae}. Actual inside the range ${percent(accuracy.overall.rangeCoverage)} of the time.`}
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-head"><span>Expected surplus today</span><span className="stat-icon orange">⇢</span></div>
          <strong>{todayRows.length ? `≈ ${kg(rescue.expectedKgToday)}` : "—"}</strong>
          <div className="stat-caption">{todayRows.length ? `~${meals(todayMeals)} meals. Food partners can take ${kg(rescue.humanFreeKg)} in the next 24 h.` : "No forecast for today."}</div>
        </article>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Leftovers: actual against forecast</h2>
            <p>Logged leftover meals per day{scope === "campus" ? " across the halls in view that use forecasting" : ""}. Past forecasts are recomputed for each day from the logs before it (backtest).</p>
          </div>
          <span className="period-select">Last {EVALUATION_DAYS} days + 2</span>
        </div>
        {hasHistory ? <SurplusChart days={dashboard.chart} /> : <p className="empty-state">No production logs in the last {EVALUATION_DAYS} days.</p>}
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Tomorrow, {formatDay(dashboard.tomorrow, { weekday: "long", month: "short", day: "numeric" })}</h2>
            <p>Expected leftovers by service and food. The suggestion is the smallest leftover of the weeks it is based on, so following it would not have caused a shortage in any of them.</p>
          </div>
        </div>
        {tomorrowRows.length ? <ForecastTable rows={tomorrowRows} scope={scope} /> : <p className="empty-state">No forecast for tomorrow yet.</p>}
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>How the forecast feeds the other modules</h2>
            <p>Read-only links: the forecast informs these modules but never changes a listing, a price, or a rescue route.</p>
          </div>
        </div>
        <div className="connection-grid">
          <article className="connection-card">
            <h3>Closing bags</h3>
            <p>About <b>{meals(todayMeals)}</b> leftover meals are expected today. So far {meals(connections.closingBags.portionsOffered)} closing-bag portions were published today and {meals(connections.closingBags.portionsPickedUp)} picked up.</p>
            {scope === "hall" && <p><Link href="/merchant">Publish a closing bag →</Link></p>}
          </article>
          <article className="connection-card">
            <h3>Automatic discounts</h3>
            <p>
              {highToday.length ? <><b>{highToday.length}</b> service{highToday.length === 1 ? " is" : "s are"} at high risk today. </> : "No service is at high risk today. "}
              {connections.closingBags.autoPricedListings} of today&apos;s {connections.closingBags.listings} listings use the automatic discount. Staff can turn it on per listing when they publish.
            </p>
          </article>
          <article className="connection-card">
            <h3>Rescue routing</h3>
            <p>Expected surplus today ≈ <b>{kg(rescue.expectedKgToday)}</b>. Pantry, shelter, and staff kitchen can take {kg(rescue.humanFreeKg)} in the next 24 hours; compost {kg(rescue.compostFreeKg)}.</p>
            {rescue.humanFreeKg !== null && (
              <div className={`meter ${rescueTight ? "tight" : ""}`} role="img" aria-label={`Expected surplus uses ${Math.round(rescueShare * 100)}% of the free rescue capacity`}>
                <span style={{ width: `${Math.max(2, rescueShare * 100)}%` }} />
              </div>
            )}
            <p><small>{rescueTight ? "⚠ More surplus than free capacity: plan extra rescue before closing." : "Worst case: if no closing bag sells."}</small></p>
          </article>
          <article className="connection-card">
            <h3>Impact</h3>
            <p>Following tomorrow&apos;s suggestion avoids ≈ <b>{kg(connections.impact.reductionKg)}</b> of food ({kg(connections.impact.reductionCo2eKg)} CO₂e) before it is cooked. If tomorrow&apos;s expected surplus were wasted: {kg(connections.impact.atStakeKg)} ({kg(connections.impact.atStakeCo2eKg)} CO₂e).</p>
            <p><small>Emission factors from the Impact Estimator (proxy values){connections.impact.factorCoverage !== null && connections.impact.factorCoverage < 1 ? `, available for ${percent(connections.impact.factorCoverage)} of the services` : ""}.</small></p>
          </article>
          <article className="connection-card">
            <h3>Staff alerts</h3>
            <p>When a service is at high risk tomorrow (leftovers of at least {Math.round(HIGH_RISK_SHARE * 100)}% of the prepared meals and {MIN_ALERT_MEALS} or more), the hall&apos;s staff get one in-app notification with the suggestion.</p>
          </article>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Forecast accuracy (evaluation report)</h2>
            <p>Backtest over the last {EVALUATION_DAYS} days: error in meals per service and day, against the same weekday last week as a simpler baseline.</p>
          </div>
        </div>
        {accuracy.rows.length ? (
          <div className="table-wrap">
            <table className="surplus-table">
              <thead>
                <tr>{scope === "campus" && <th>DINING HALL</th>}<th>SERVICE</th><th>FOOD</th><th>DAYS COMPARED</th><th>FORECAST ERROR</th><th>LAST-WEEK ERROR</th><th>ACTUAL IN RANGE</th></tr>
              </thead>
              <tbody>
                {accuracy.rows.map((row) => (
                  <tr key={`${row.hallName}-${row.service}-${row.category}`}>
                    {scope === "campus" && <td className="strong-cell">{row.hallName}</td>}
                    <td>{serviceLabel[row.service]}</td>
                    <td>{categoryLabel[row.category]}</td>
                    <td className="numeric">{row.summary.comparedDays}</td>
                    <td className="numeric">{row.summary.baselineMae ?? "—"}</td>
                    <td className="numeric">{row.summary.naiveMae ?? "—"}</td>
                    <td className="numeric">{percent(row.summary.rangeCoverage)}</td>
                  </tr>
                ))}
                <tr className="total-row">
                  {scope === "campus" && <td>All</td>}
                  <td colSpan={2}>{scope === "campus" ? "" : "All services"}</td>
                  <td className="numeric">{accuracy.overall.comparedDays}</td>
                  <td className="numeric">{accuracy.overall.baselineMae ?? "—"}</td>
                  <td className="numeric">{accuracy.overall.naiveMae ?? "—"}</td>
                  <td className="numeric">{percent(accuracy.overall.rangeCoverage)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : <p className="empty-state">Nothing to evaluate yet.</p>}
      </section>

      <section className="surplus-two-columns">
        <article className="panel">
          <div className="panel-heading"><div><h2>Campus events, next 7 days</h2><p>Context shown next to the forecast. The baseline does not adjust for events, so review those days yourself.</p></div></div>
          {dashboard.upcomingEvents.length ? (
            <ul className="event-list">
              {dashboard.upcomingEvents.map((event) => (
                <li key={event.id}>
                  <b>{event.name}</b>
                  <span>{eventWhen(event)} · {event.hallName ?? "Whole campus"}{event.expectedAttendance ? ` · ~${event.expectedAttendance} people` : ""}</span>
                  {event.notes && <small>{event.notes}</small>}
                </li>
              ))}
            </ul>
          ) : <p className="empty-state">No events recorded.</p>}
        </article>
        <article className="panel">
          <div className="panel-heading"><div><h2>How the forecast works</h2><p>{dashboard.model ? `${dashboard.model.name} ${dashboard.model.versionLabel}` : "Baseline model"}: a statistical baseline, not a trained AI model.</p></div></div>
          <ul className="method-list">
            <li>Expected leftovers = the median leftover of the same service and food on the same weekday in the previous {HISTORY_WEEKS} weeks (at least {MIN_HISTORY_WEEKS} needed).</li>
            <li>The median, not the average, so one mistyped log does not move the forecast much once there are 3 or more weeks.</li>
            <li>The range is the lowest to the highest of those weeks; the prep suggestion is the lowest.</li>
            <li>Inputs: the daily production logs that staff enter after each service. Weather and events are shown, not used.</li>
            <li>Evaluated on held-out days against the same weekday last week (error in meals and range hit rate).</li>
            <li>Forecasts are written by the scheduler each day for the halls that opted in, and never change a listing or a price.</li>
          </ul>
        </article>
      </section>
    </>
  );
}
