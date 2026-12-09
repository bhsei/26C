"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { generateSurplusForecasts, recordDailyProduction } from "@/lib/surplus-engine";
import { campusDay, dayKey, parseProductionEntry } from "@/lib/surplus-forecast";

// Server actions of the predictive surplus engine (REQ-FUNC-021, 027). They are
// the engine's own entry point (SAD QAS-9) and only ever act on the staff
// member's own dining hall. Nothing here touches listings, orders, or prices.

function revalidateForecastViews() {
  revalidatePath("/forecast");
  revalidatePath("/admin");
  revalidatePath("/merchant");
}

// A staff member turns forecasting on or off for their own hall (opt-in, off by default).
export async function setSurplusForecasting(formData: FormData) {
  const supervisor = await requireRole("SUPERVISOR");
  if (!supervisor.diningHallId) return;
  const enabled = formData.get("enabled") === "on";
  await prisma.diningHall.update({ where: { id: supervisor.diningHallId }, data: { surplusForecastEnabled: enabled } });
  if (enabled) {
    // Forecast at once instead of at the next scheduler tick. A failure here only delays the forecast.
    try {
      await generateSurplusForecasts(prisma, { diningHallIds: [supervisor.diningHallId] });
    } catch (error) {
      console.error("Surplus forecast after opt-in failed; the scheduler will retry:", error);
    }
  }
  revalidateForecastViews();
  redirect(`/forecast?forecasting=${enabled ? "on" : "off"}`);
}

// A staff member logs, or corrects, one service of their own hall (REQ-FUNC-027).
export async function logDailyProduction(formData: FormData) {
  const supervisor = await requireRole("SUPERVISOR");
  if (!supervisor.diningHallId) return;
  const field = (name: string) => String(formData.get(name) ?? "");
  const parsed = parseProductionEntry(
    {
      producedOn: field("producedOn"),
      service: field("service"),
      category: field("category"),
      preparedMeals: field("preparedMeals"),
      soldMeals: field("soldMeals"),
      leftoverMeals: field("leftoverMeals"),
      leftoverKg: field("leftoverKg"),
    },
    campusDay(new Date()),
  );
  if (!parsed.ok) redirect(`/forecast?error=${parsed.error}#production-log`);
  await recordDailyProduction(prisma, supervisor.diningHallId, supervisor.id, parsed.entry);
  revalidateForecastViews();
  redirect(`/forecast?logged=${dayKey(parsed.entry.producedOn)}#production-log`);
}
