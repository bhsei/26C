import type { PrismaClient } from "@/app/generated/prisma/client";

// The retention rules that are implemented (SAD Table 30). Every scheduler tick
// runs them. Order anonymization and account deletion are planned, not built.

export const NOTIFICATION_RETENTION_DAYS = 90;

/** Deletes expired sessions and notifications older than the retention period. */
export async function purgeExpiredPersonalData(db: PrismaClient, now = new Date()) {
  const notificationCutoff = new Date(now.getTime() - NOTIFICATION_RETENTION_DAYS * 24 * 60 * 60 * 1000);
  const sessions = await db.authSession.deleteMany({ where: { expiresAt: { lte: now } } });
  const notifications = await db.notification.deleteMany({ where: { createdAt: { lt: notificationCutoff } } });
  return { expiredSessionsDeleted: sessions.count, oldNotificationsDeleted: notifications.count };
}
