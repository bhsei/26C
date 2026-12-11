import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { logDailyProduction, setSurplusForecasting } from "@/app/forecast-actions";
import { loadRecentProductionLogs, loadSurplusDashboard, type SurplusDashboard } from "@/lib/surplus-dashboard";
import {
  CAMPUS_TIME_ZONE,
  FOOD_CATEGORIES,
  MEAL_SERVICES,
  MIN_HISTORY_WEEKS,
  PRODUCTION_LOG_WINDOW_DAYS,
  addDays,
  campusDay,
  categoryLabel,
  dayKey,
  formatDay,
  parseDayKey,
  productionEntryErrors,
  serviceLabel,
  type ProductionEntryError,
} from "@/lib/surplus-forecast";
import DashboardShell from "@/app/components/DashboardShell";
import SurplusDashboardView from "@/app/components/SurplusDashboardView";

export const dynamic = "force-dynamic";

// A dining hall's surplus forecast page (staff): the opt-in switch, the hall's
// forecast, and the daily production log the forecast is computed from
// (REQ-FUNC-021, 027). Scoped to the staff member's own hall.

type SearchParams = Promise<{ error?: string; logged?: string; forecasting?: string }>;

export default async function ForecastPage({ searchParams }: { searchParams: SearchParams }) {
  const [supervisor, params] = await Promise.all([requireRole("SUPERVISOR"), searchParams]);
  const hall = supervisor.diningHallId
    ? await prisma.diningHall.findUnique({ where: { id: supervisor.diningHallId }, select: { id: true, name: true, surplusForecastEnabled: true } })
    : null;
  if (!hall) {
    return <DashboardShell user={supervisor} active="forecast"><p className="empty-state">Your account is not assigned to a dining hall.</p></DashboardShell>;
  }

  const now = new Date();
  const today = campusDay(now);
  const logs = await loadRecentProductionLogs(prisma, hall.id, today, 28);
  let dashboard: SurplusDashboard | null = null;
  let dashboardFailed = false;
  if (hall.surplusForecastEnabled) {
    try {
      dashboard = await loadSurplusDashboard(prisma, { hallIds: [hall.id], now });
    } catch (error) {
      dashboardFailed = true;
      console.error("Could not load the hall's surplus forecast:", error);
    }
  }

  const error = params.error && Object.hasOwn(productionEntryErrors, params.error) ? productionEntryErrors[params.error as ProductionEntryError] : null;
  const logged = params.logged ? parseDayKey(params.logged) : null;
  const campusHour = Number(new Intl.DateTimeFormat("en-US", { timeZone: CAMPUS_TIME_ZONE, hour: "numeric", hourCycle: "h23" }).format(now));
  const defaultService = campusHour < 15 ? "LUNCH" : "DINNER";

  // Services the hall logged in the last four weeks that have no log on one of the last seven days.
  const seriesSeen = new Map(logs.flatMap((log) => (log.category ? [[`${log.service}|${log.category}`, { service: log.service, category: log.category }] as const] : [])));
  const firstLogged = new Map<string, string>();
  for (const log of logs) {
    const key = `${log.service}|${log.category}`;
    if (!firstLogged.has(key) || dayKey(log.day) < firstLogged.get(key)!) firstLogged.set(key, dayKey(log.day));
  }
  const loggedKeys = new Set(logs.map((log) => `${dayKey(log.day)}|${log.service}|${log.category}`));
  const missing = Array.from({ length: 7 }, (_, index) => addDays(today, -(index + 1))).flatMap((day) =>
    [...seriesSeen.values()].filter(({ service, category }) => dayKey(day) > (firstLogged.get(`${service}|${category}`) ?? "") && !loggedKeys.has(`${dayKey(day)}|${service}|${category}`)).map((series) => ({ day, ...series })),
  );
  const lastWeekLogs = logs.filter((log) => log.day >= addDays(today, -6));

  return (
    <DashboardShell user={supervisor} active="forecast">
      <div className="surplus-page">
        <div className="welcome-row">
          <div>
            <p className="eyebrow">STAFF PLANNING · {hall.name.toUpperCase()}</p>
            <h1>Surplus Forecast <span>✳</span></h1>
            <p className="subtitle">Plan tomorrow&apos;s prep with the expected leftovers of your hall. The forecast only suggests; you decide.</p>
          </div>
        </div>

        <section className={`panel opt-in-panel ${hall.surplusForecastEnabled ? "is-on" : ""}`}>
          <div>
            <h2>{hall.surplusForecastEnabled ? "Forecasting is on" : "Forecasting is off"}</h2>
            <p>
              {hall.surplusForecastEnabled
                ? "Each day SecondHelping forecasts the leftovers of every service from your production logs, suggests how many fewer meals you could prepare, and alerts you when tomorrow looks high."
                : "When it is on, SecondHelping forecasts the leftovers of every service from your production logs, suggests how many fewer meals you could prepare, and alerts you when tomorrow looks high."}
              {" "}It never changes your listings, prices, or reservations, and you can turn it off at any time.
            </p>
            {params.forecasting === "on" && <p role="status" className="form-message success">Forecasting turned on.</p>}
            {params.forecasting === "off" && <p role="status" className="form-message">Forecasting turned off. Your logs are kept.</p>}
          </div>
          <form action={setSurplusForecasting}>
            <input type="hidden" name="enabled" value={hall.surplusForecastEnabled ? "" : "on"} />
            <button type="submit" className={hall.surplusForecastEnabled ? "secondary-button" : "filter-button"}>
              {hall.surplusForecastEnabled ? "Turn forecasting off" : "Turn forecasting on"}
            </button>
          </form>
        </section>

        {dashboardFailed && <p className="surplus-notice warning">The forecast could not be loaded right now. Publishing and reservations are not affected.</p>}
        {dashboard && <SurplusDashboardView dashboard={dashboard} scope="hall" />}

        <section className="panel" id="production-log">
          <div className="panel-heading">
            <div>
              <h2>Daily production log</h2>
              <p>
                Log each service after it ends: prepared meals from the kitchen production sheet, meals sold at regular price from the till&apos;s end-of-service report,
                and the meals left when regular service ended (counted, and weighed if you can). The forecast needs at least {MIN_HISTORY_WEEKS} weeks of logs for each service.
              </p>
            </div>
          </div>
          {error && <p role="alert" className="form-message error">{error}</p>}
          {logged && !error && <p role="status" className="form-message success">Saved the log for {formatDay(logged, { weekday: "long", month: "short", day: "numeric" })}.</p>}
          <form action={logDailyProduction} className="surplus-form">
            <label>Date<input type="date" name="producedOn" required defaultValue={dayKey(today)} min={dayKey(addDays(today, -(PRODUCTION_LOG_WINDOW_DAYS - 1)))} max={dayKey(today)} /></label>
            <label>Service
              <select name="service" required defaultValue={defaultService}>
                {MEAL_SERVICES.map((service) => <option key={service} value={service}>{serviceLabel[service]}</option>)}
              </select>
            </label>
            <label>Food
              <select name="category" required defaultValue="">
                <option value="" disabled>Choose…</option>
                {FOOD_CATEGORIES.map((category) => <option key={category} value={category}>{categoryLabel[category]}</option>)}
              </select>
            </label>
            <label>Prepared meals<input type="number" name="preparedMeals" min={1} max={5000} step={1} required /></label>
            <label>Sold at regular price<input type="number" name="soldMeals" min={0} max={5000} step={1} required /></label>
            <label>Leftover meals <small>(blank = prepared − sold)</small><input type="number" name="leftoverMeals" min={0} max={5000} step={1} /></label>
            <label>Leftover weight, kg <small>(optional)</small><input type="number" name="leftoverKg" min={0} step={0.1} /></label>
            <div className="form-actions"><button type="submit" className="filter-button">Save log</button></div>
          </form>
          <p className="form-hint">Saving the same date, service, and food again corrects the entry. You can log today and the {PRODUCTION_LOG_WINDOW_DAYS - 1} days before it.</p>

          {missing.length > 0 && (
            <p className="surplus-notice warning">
              <span aria-hidden="true">⚠</span>
              <span><b>{missing.length} log{missing.length === 1 ? "" : "s"} missing in the last 7 days:</b>{" "}
                {missing.slice(0, 6).map((entry) => `${formatDay(entry.day)} ${serviceLabel[entry.service]} · ${categoryLabel[entry.category]}`).join("; ")}
                {missing.length > 6 ? `; and ${missing.length - 6} more` : ""}. Forecasts use the weeks that were logged.</span>
            </p>
          )}

          <div className="table-wrap">
            <table className="surplus-table">
              <thead><tr><th>DATE</th><th>SERVICE</th><th>FOOD</th><th>PREPARED</th><th>SOLD</th><th>LEFTOVER</th><th>WEIGHT</th><th>LOGGED BY</th></tr></thead>
              <tbody>
                {lastWeekLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{formatDay(log.day)}</td>
                    <td>{serviceLabel[log.service]}</td>
                    <td>{log.category ? categoryLabel[log.category] : "—"}</td>
                    <td className="numeric">{log.preparedMeals}</td>
                    <td className="numeric">{log.soldMeals}</td>
                    <td className="numeric"><b>{log.leftoverMeals}</b></td>
                    <td className="numeric">{log.leftoverKg === null ? "—" : `${log.leftoverKg} kg`}</td>
                    <td>{log.recordedBy ?? <small>Seed (synthetic)</small>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {lastWeekLogs.length === 0 && <p className="empty-state">No logs in the last 7 days.</p>}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
