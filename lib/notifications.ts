import prisma from "@/lib/prisma";
import type { Prisma, PrismaClient } from "@/app/generated/prisma/client";
import { ownNotification } from "@/lib/access-scope";

type Db = PrismaClient | Prisma.TransactionClient;

/**
 * Writes the "reservation confirmed" notifications for the student and the listing's creator.
 * Pass the transaction client of the payment, so the notifications commit with it.
 */
export async function sendOrderPlacedNotifications(orderId: string, db: Db = prisma) {
  // Fetch the order with needed relations
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: {
      listing: {
        include: {
          food: true,
          diningHall: true,
          createdBy: true,
        }
      },
    },
  });

  if (!order) return;

  const pickupStart = order.pickupWindowStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const pickupEnd = order.pickupWindowEnd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // 1. Notification for the Student
  await db.notification.create({
    data: {
      userId: order.studentId,
      message: `Your reservation for ${order.listing.food.name} is confirmed! Pick it up at ${order.listing.diningHall.name} between ${pickupStart} and ${pickupEnd}.`,
    },
  });

  // 2. Notification for the Merchant (Supervisor who created the listing)
  if (order.listing.createdById) {
    await db.notification.create({
      data: {
        userId: order.listing.createdById,
        message: `New order placed for ${order.listing.food.name}. Match pickup code: ${order.pickupCode}.`,
      },
    });
  }
}

/**
 * Marks one of the user's own notifications as read (REQ-FUNC-017 AC5).
 * Returns false, and changes nothing, for an unknown ID or another user's notification.
 */
export async function markNotificationAsReadFor(db: Db, userId: string, notificationId: string) {
  const result = await db.notification.updateMany({
    where: ownNotification(userId, notificationId),
    data: { isRead: true },
  });
  return result.count === 1;
}
