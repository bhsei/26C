/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config();

// Local scheduler sidecar: asks the application to run one scheduler tick
// (settlement, automatic pricing, reminders, impact sync, retention, surplus forecasts)
// every minute.
const TICK_INTERVAL_MS = 60_000;
// Give up waiting after five minutes so a hung request cannot stop the scheduler.
const TICK_TIMEOUT_MS = 5 * 60_000;
const target = new URL("/api/scheduler/tick", process.env.APP_BASE_URL || "http://localhost:3000");

let tickRunning = false;

async function tick() {
  // Never overlap ticks. Overlap would still be safe, because every step of a
  // tick is idempotent, but it would only repeat work.
  if (tickRunning) {
    console.warn("The previous scheduler tick is still running; skipping this one.");
    return;
  }
  tickRunning = true;
  try {
    const res = await fetch(target, {
      method: "POST",
      headers: { "x-cron-secret": process.env.CRON_SECRET || "" },
      signal: AbortSignal.timeout(TICK_TIMEOUT_MS),
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error(`Scheduler endpoint returned HTTP ${res.status}:`, result);
      return;
    }
    if (result.automaticPricesAdjusted > 0) {
      console.log(`Automatically adjusted ${result.automaticPricesAdjusted} listing price(s).`);
    }
  } catch (error) {
    // The Next.js server may still be starting up or compiling.
    console.warn("Scheduler could not reach the application:", error instanceof Error ? error.message : error);
  } finally {
    tickRunning = false;
  }
}

setInterval(tick, TICK_INTERVAL_MS);
