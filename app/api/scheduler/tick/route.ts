import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { settleUnavailableOrders } from "@/lib/order-lifecycle";
import { adjustAutomaticListingPrices } from "@/lib/dynamic-pricing";
import { sendDueReminders } from "@/lib/reminders";
import { syncImpactRecords } from "@/lib/sync";
import { purgeExpiredPersonalData } from "@/lib/retention";
import { generateSurplusForecasts } from "@/lib/surplus-engine";

export const dynamic = "force-dynamic";

// The scheduler endpoint, called by cron.js every 60 seconds. It changes state,
// so it accepts only POST; Next.js answers 405 to any other method. Every step
// is idempotent, so a repeated or overlapping tick cannot apply a transition, a
// markdown, or a reminder twice.

function hasSchedulerSecret(request: Request) {
  const expected = process.env.CRON_SECRET;
  const provided = request.headers.get("x-cron-secret");
  if (!expected || !provided) return false;
  const expectedBytes = Buffer.from(expected);
  const providedBytes = Buffer.from(provided);
  return providedBytes.length === expectedBytes.length && timingSafeEqual(providedBytes, expectedBytes);
}

export async function POST(request: Request) {
  if (!hasSchedulerSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  // Settlement runs first, so later steps never select an order or listing that has just expired.
  await settleUnavailableOrders(now);
  const pricing = await adjustAutomaticListingPrices(now);
  const reminders = await sendDueReminders(prisma, now);
  // Pickups that have no impact record yet (normally none: confirmPickup records them at once).
  const impact = await syncImpactRecords(prisma, { onlyMissing: true });
  const retention = await purgeExpiredPersonalData(prisma, now);
  // Surplus forecasts for today and tomorrow (REQ-FUNC-021): last, and isolated, so
  // a forecasting failure never holds back settlement, reminders, or retention.
  let forecasts = { created: 0, alerts: 0 };
  let surplusForecastFailed = false;
  try {
    forecasts = await generateSurplusForecasts(prisma, { now });
  } catch (error) {
    surplusForecastFailed = true;
    console.error("Surplus forecast step failed; the next tick retries:", error);
  }

  return NextResponse.json({
    success: true,
    automaticPricesReviewed: pricing.reviewed,
    automaticPricesAdjusted: pricing.adjusted,
    openingRemindersSent: reminders.opening,
    alreadyOpenRemindersSent: reminders.alreadyOpen,
    closingRemindersSent: reminders.closing,
    impactRecordsAdded: impact.upserted,
    expiredSessionsDeleted: retention.expiredSessionsDeleted,
    oldNotificationsDeleted: retention.oldNotificationsDeleted,
    surplusForecastsCreated: forecasts.created,
    surplusAlertsSent: forecasts.alerts,
    surplusForecastFailed,
  });
}
