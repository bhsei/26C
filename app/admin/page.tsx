import Link from "next/link";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { forecastHallScope } from "@/lib/access-scope";
import { loadSurplusDashboard, type SurplusDashboard } from "@/lib/surplus-dashboard";
import { EVALUATION_DAYS, formatDay } from "@/lib/surplus-forecast";
import DashboardShell from "@/app/components/DashboardShell";
import SurplusDashboardView from "@/app/components/SurplusDashboardView";

export const dynamic = "force-dynamic";

// Campus dashboard of the campus administrator (REQ-FUNC-028): the surplus
// forecast of every dining hall, or of one hall picked in the filter. Read-only.

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ hall?: string }> }) {
  const [admin, params] = await Promise.all([requireRole("ADMIN"), searchParams]);
  const halls = await prisma.diningHall.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  const requested = params.hall ? halls.find((hall) => hall.id === params.hall) ?? null : null;
  if (params.hall && !requested) redirect("/admin");
  const scope = forecastHallScope(admin, requested?.id ?? null) ?? [];

  let dashboard: SurplusDashboard | null = null;
  try {
    dashboard = await loadSurplusDashboard(prisma, { hallIds: scope });
  } catch (error) {
    console.error("Could not load the campus surplus dashboard:", error);
  }

  return (
    <DashboardShell user={admin} active="admin">
      <div className="surplus-page">
        <div className="welcome-row">
          <div>
            <p className="eyebrow">CAMPUS ADMINISTRATION</p>
            <h1>Campus Dashboard <span>✳</span></h1>
            <p className="subtitle">Expected leftovers in every dining hall, the prep each hall could save, and how the forecast connects to closing bags, rescue, and impact.</p>
          </div>
        </div>

        <form method="get" className="surplus-filter" aria-label="Filter the dashboard">
          <label>
            Dining hall
            <select name="hall" defaultValue={requested?.id ?? ""}>
              <option value="">All dining halls</option>
              {halls.map((hall) => <option key={hall.id} value={hall.id}>{hall.name}</option>)}
            </select>
          </label>
          <button type="submit" className="filter-button">Apply filter</button>
          {requested && <Link href="/admin" className="view-all">Show all dining halls <span>→</span></Link>}
          <span className="filter-scope">{requested ? `Showing ${requested.name}` : `Showing all ${halls.length} dining halls`}</span>
        </form>

        {!dashboard ? (
          <p className="surplus-notice warning">The forecast could not be loaded right now. The marketplace is not affected; try again in a minute.</p>
        ) : (
          <>
            {!requested && (
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Dining halls</h2>
                    <p>Each hall decides whether to use forecasting. Halls that opted out keep their logs but get no forecast.</p>
                  </div>
                </div>
                <div className="table-wrap">
                  <table className="surplus-table">
                    <thead>
                      <tr><th>DINING HALL</th><th>FORECASTING</th><th>EXPECTED TOMORROW</th><th>SUGGESTED REDUCTION</th><th>ERROR, {EVALUATION_DAYS} DAYS</th><th>LAST LOG</th><th>MISSING LOGS, 7 DAYS</th><th /></tr>
                    </thead>
                    <tbody>
                      {dashboard.halls.map((hall) => (
                        <tr key={hall.id}>
                          <td className="strong-cell">{hall.name}</td>
                          <td>{hall.enabled ? <span className="status status-complete">● On</span> : <span className="status status-cancelled">○ Off</span>}</td>
                          <td className="numeric">{hall.tomorrow ? <><b>~{hall.tomorrow.meals}</b> meals <small>({hall.tomorrow.low}–{hall.tomorrow.high})</small></> : "—"}</td>
                          <td className="numeric">{hall.tomorrow ? `${hall.tomorrow.reduction} meals` : "—"}</td>
                          <td className="numeric">{hall.accuracy.baselineMae === null ? "—" : <>{hall.accuracy.baselineMae} <small>(last week: {hall.accuracy.naiveMae})</small></>}</td>
                          <td>{hall.lastLoggedDay ? formatDay(hall.lastLoggedDay) : "Never"}</td>
                          <td className="numeric">{hall.missingLogs > 0 ? <span className="status status-pending">{hall.missingLogs}</span> : "0"}</td>
                          <td><Link className="view-all" href={`/admin?hall=${encodeURIComponent(hall.id)}`}>View <span>→</span></Link></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
            {requested && !dashboard.halls[0]?.enabled && (
              <p className="surplus-notice warning">{requested.name} has turned forecasting off. Its staff can turn it on from their Surplus Forecast page.</p>
            )}
            {dashboard.enabledHalls > 0 ? (
              <SurplusDashboardView dashboard={dashboard} scope="campus" />
            ) : (
              !requested && <p className="surplus-notice">No dining hall uses forecasting yet. Each hall&apos;s staff can turn it on from their Surplus Forecast page.</p>
            )}
          </>
        )}
      </div>
    </DashboardShell>
  );
}
