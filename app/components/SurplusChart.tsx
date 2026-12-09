"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

// Leftover meals per day: logged leftovers (columns) against the baseline forecast
// (line) and its range (band), for the past four weeks plus today and tomorrow.
// Colors: the app's chart blue for actuals and orange for the forecast, a pair
// validated for color-vision deficiency. Orange is below 3:1 on white, so the
// chart also has a direct label, a legend, and a table view. The chart is drawn
// at the width of its container, so text and marks keep their pixel sizes.

export type SurplusChartDay = {
  key: string;
  label: string;
  tick: string;
  actual: number | null;
  forecast: number | null;
  low: number | null;
  high: number | null;
  naive: number | null;
  kind: "past" | "today" | "tomorrow";
};

const DEFAULT_WIDTH = 720;
const MIN_WIDTH = 320;
const H = 250;
const M = { top: 14, right: 46, bottom: 30, left: 40 };
const ACTUAL = "#3b82f6";
const ACTUAL_ACTIVE = "#1d4ed8";
const FORECAST = "#f47230";

function niceTicks(max: number) {
  const target = Math.max(1, max) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(target));
  const step = [1, 2, 5, 10].map((m) => m * magnitude).find((s) => s >= target) ?? 10 * magnitude;
  const top = Math.max(step, Math.ceil(max / step) * step);
  return Array.from({ length: Math.round(top / step) + 1 }, (_, index) => index * step);
}

function barPath(x: number, y: number, width: number, height: number) {
  if (height <= 0) return "";
  const r = Math.min(4, width / 2, height);
  return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`;
}

/** Splits the indices where `has` is true into runs of consecutive days. */
function runs(days: SurplusChartDay[], has: (day: SurplusChartDay) => boolean) {
  const result: number[][] = [];
  let current: number[] = [];
  days.forEach((day, index) => {
    if (has(day)) current.push(index);
    else if (current.length) {
      result.push(current);
      current = [];
    }
  });
  if (current.length) result.push(current);
  return result;
}

export default function SurplusChart({ days }: { days: SurplusChartDay[] }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [W, setWidth] = useState(DEFAULT_WIDTH);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      if (width > 0) setWidth(Math.max(MIN_WIDTH, width));
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const plotW = W - M.left - M.right;
  const plotH = H - M.top - M.bottom;
  const slot = plotW / Math.max(1, days.length);
  const barW = Math.min(14, slot - 4);
  const maxValue = Math.max(1, ...days.flatMap((day) => [day.actual ?? 0, day.high ?? 0, day.forecast ?? 0]));
  const ticks = niceTicks(maxValue);
  const top = ticks[ticks.length - 1];
  const x = (index: number) => M.left + index * slot + slot / 2;
  const y = (value: number) => M.top + plotH - (value / top) * plotH;
  const baseline = M.top + plotH;
  const firstFuture = days.findIndex((day) => day.kind !== "past");

  const bandRuns = runs(days, (day) => day.low !== null && day.high !== null);
  const lineRuns = runs(days, (day) => day.forecast !== null);
  const last = days[days.length - 1];

  function indexAt(clientX: number) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return null;
    const svgX = ((clientX - rect.left) / rect.width) * W;
    return Math.min(days.length - 1, Math.max(0, Math.floor((svgX - M.left) / slot)));
  }
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => setActive(indexAt(event.clientX));
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const step = event.key === "ArrowLeft" ? -1 : 1;
      setActive((current) => Math.min(days.length - 1, Math.max(0, (current ?? days.length - 1) + (current === null ? 0 : step))));
    } else if (event.key === "Escape") {
      setActive(null);
    }
  }

  const activeDay = active === null ? null : days[active];
  const tooltipLeft = active === null ? 0 : (x(active) / W) * 100;

  return (
    <div>
      <div className="chart-key" aria-hidden="true">
        <span><i className="key-bar" />Actual leftovers</span>
        <span><i className="key-line" />Forecast (baseline)</span>
        <span><i className="key-band" />Forecast range</span>
      </div>
      <div
        ref={frameRef}
        className="surplus-chart"
        tabIndex={0}
        role="group"
        aria-label="Leftover meals per day, actual against forecast. Use the left and right arrow keys to read each day; the same values are in the table below."
        onKeyDown={onKeyDown}
        onFocus={() => setActive((current) => current ?? days.length - 1)}
        onBlur={() => setActive(null)}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          role="img"
          aria-label={`Leftover meals per day for the last ${days.filter((day) => day.kind === "past").length} days, with the forecast for today and tomorrow.`}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setActive(null)}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={M.left} x2={W - M.right} y1={y(tick)} y2={y(tick)} stroke={tick === 0 ? "#cbd5e1" : "#e2e8f0"} strokeWidth={1} />
              <text x={M.left - 6} y={y(tick) + 3.5} textAnchor="end" className="chart-axis">{tick.toLocaleString("en-US")}</text>
            </g>
          ))}
          {firstFuture > 0 && <line x1={M.left + firstFuture * slot} x2={M.left + firstFuture * slot} y1={M.top} y2={baseline} stroke="#cbd5e1" strokeWidth={1} />}

          {bandRuns.map((run) => {
            const upper = run.map((index) => `${x(index)},${y(days[index].high!)}`);
            const lower = [...run].reverse().map((index) => `${x(index)},${y(days[index].low!)}`);
            return <polygon key={`band-${run[0]}`} points={[...upper, ...lower].join(" ")} fill={FORECAST} fillOpacity={0.12} />;
          })}

          {days.map((day, index) =>
            day.actual === null ? null : (
              <path
                key={`bar-${day.key}`}
                d={barPath(x(index) - barW / 2, y(day.actual), barW, baseline - y(day.actual))}
                fill={active === index ? ACTUAL_ACTIVE : ACTUAL}
              />
            ),
          )}

          {lineRuns.map((run) =>
            run.length > 1 ? (
              <polyline
                key={`line-${run[0]}`}
                points={run.map((index) => `${x(index)},${y(days[index].forecast!)}`).join(" ")}
                fill="none"
                stroke={FORECAST}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ) : null,
          )}

          {days.map((day, index) =>
            day.forecast !== null && (day.kind !== "past" || active === index || lineRuns.some((run) => run.length === 1 && run[0] === index)) ? (
              <circle key={`dot-${day.key}`} cx={x(index)} cy={y(day.forecast)} r={4.5} fill={FORECAST} stroke="#ffffff" strokeWidth={2} />
            ) : null,
          )}

          {last && last.forecast !== null && (
            <text x={x(days.length - 1) + 9} y={y(last.forecast) + 4} className="chart-direct-label">~{last.forecast}</text>
          )}

          {/* Tomorrow's tick sits on a second line, so it never collides with today's. */}
          {days.map((day, index) =>
            day.kind !== "past" || index % 7 === 0 ? (
              <text key={`tick-${day.key}`} x={x(index)} y={day.kind === "tomorrow" ? H - 3 : H - 15} textAnchor="middle" className={day.kind === "past" ? "chart-axis" : "chart-axis strong"}>
                {day.kind === "today" ? "Today" : day.kind === "tomorrow" ? "Tomorrow" : day.tick}
              </text>
            ) : null,
          )}
          {active !== null && <line x1={x(active)} x2={x(active)} y1={M.top} y2={baseline} stroke="#94a3b8" strokeWidth={1} pointerEvents="none" />}
        </svg>
        {activeDay && (
          <div
            className="chart-tooltip"
            role="status"
            style={{ left: `${tooltipLeft}%`, transform: tooltipLeft > 60 ? "translateX(calc(-100% - 12px))" : "translateX(12px)" }}
          >
            <div className="tooltip-title">{activeDay.label}</div>
            {activeDay.actual !== null && (
              <div className="tooltip-row"><i style={{ background: ACTUAL, height: 8, width: 8, borderRadius: 2 }} /><b>{activeDay.actual}</b> actual leftovers</div>
            )}
            {activeDay.kind !== "past" && activeDay.actual === null && <div className="tooltip-row muted">Not logged yet</div>}
            {activeDay.forecast !== null ? (
              <div className="tooltip-row"><i style={{ background: FORECAST }} /><b>{activeDay.forecast}</b> forecast · range {activeDay.low}–{activeDay.high}</div>
            ) : (
              <div className="tooltip-row muted">No forecast (not enough history)</div>
            )}
            {activeDay.naive !== null && <div className="tooltip-row muted">Same weekday last week: {activeDay.naive}</div>}
          </div>
        )}
      </div>
      <details className="chart-table">
        <summary>Show the data as a table</summary>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>DAY</th><th>ACTUAL LEFTOVERS</th><th>FORECAST</th><th>RANGE</th><th>SAME WEEKDAY LAST WEEK</th></tr>
            </thead>
            <tbody>
              {days.map((day) => (
                <tr key={day.key}>
                  <td>{day.label}</td>
                  <td className="numeric">{day.actual ?? "—"}</td>
                  <td className="numeric">{day.forecast ?? "—"}</td>
                  <td className="numeric">{day.low !== null && day.high !== null ? `${day.low}–${day.high}` : "—"}</td>
                  <td className="numeric">{day.naive ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
