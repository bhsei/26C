import type { Prisma, PrismaClient } from "@/app/generated/prisma/client";

// Pickup reminders (REQ-FUNC-018). Each reminder is claimed and written in one
// transaction: the conditional update of the order's flag succeeds for exactly
// one caller, and only that caller inserts the notification. Overlapping
// scheduler ticks therefore cannot send a reminder twice, and a crash between
// the two writes rolls both back, so the next tick sends it. Delivery is
// exactly-once.

export type ReminderFlag = "reminderOpenSent" | "reminderCloseSent";

export const OPENING_REMINDER_LEAD_MINUTES = 10;
export const CLOSING_REMINDER_LEAD_MINUTES = 30;

export const reminderMessages = {
  openingSoon: (food: string, code: string | null) =>
    `Get ready! Your pickup window for ${food} opens in ${OPENING_REMINDER_LEAD_MINUTES} minutes. Your pickup code is: ${code}.`,
  openNow: (food: string, code: string | null) =>
    `Ready for pickup! Your window for ${food} is open right now. Head over and show your pickup code: ${code}.`,
  closingSoon: (food: string, code: string | null) =>
    `Warning: Your pickup window for ${food} closes in ${CLOSING_REMINDER_LEAD_MINUTES} minutes! Please pick up your order. Don't forget to show your pickup code: ${code}.`,
};

/**
 * Claims one reminder of a RESERVED order and writes its notification, inside the
 * caller's transaction. Returns true only for the caller that sent the reminder.
 */
export async function claimReminder(
  tx: Prisma.TransactionClient,
  order: { id: string; studentId: string },
  flag: ReminderFlag,
  message: string,
): Promise<boolean> {
  const unsent = flag === "reminderOpenSent" ? { reminderOpenSent: false } : { reminderCloseSent: false };
  const sent = flag === "reminderOpenSent" ? { reminderOpenSent: true } : { reminderCloseSent: true };
  const claimed = await tx.order.updateMany({ where: { id: order.id, status: "RESERVED", ...unsent }, data: sent });
  if (claimed.count !== 1) return false;
  await tx.notification.create({ data: { userId: order.studentId, message } });
  return true;
}

/** The three reminder sweeps of a scheduler tick. Returns how many reminders this call sent. */
export async function sendDueReminders(db: PrismaClient, now = new Date()) {
  const openingCutoff = new Date(now.getTime() + OPENING_REMINDER_LEAD_MINUTES * 60_000);
  const closingCutoff = new Date(now.getTime() + CLOSING_REMINDER_LEAD_MINUTES * 60_000);

  async function sweep(where: Prisma.OrderWhereInput, flag: ReminderFlag, message: (food: string, code: string | null) => string) {
    const due = await db.order.findMany({
      where: { status: "RESERVED", ...where },
      select: { id: true, studentId: true, pickupCode: true, listing: { select: { food: { select: { name: true } } } } },
    });
    let sent = 0;
    for (const order of due) {
      const claimed = await db.$transaction((tx) => claimReminder(tx, order, flag, message(order.listing.food.name, order.pickupCode)));
      if (claimed) sent += 1;
    }
    return sent;
  }

  const opening = await sweep(
    { reminderOpenSent: false, pickupWindowStart: { gt: now, lte: openingCutoff } },
    "reminderOpenSent",
    reminderMessages.openingSoon,
  );
  const alreadyOpen = await sweep(
    { reminderOpenSent: false, pickupWindowStart: { lte: now }, pickupWindowEnd: { gt: now } },
    "reminderOpenSent",
    reminderMessages.openNow,
  );
  const closing = await sweep(
    { reminderCloseSent: false, pickupWindowEnd: { gt: now, lte: closingCutoff } },
    "reminderCloseSent",
    reminderMessages.closingSoon,
  );
  return { opening, alreadyOpen, closing };
}
