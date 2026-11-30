"use server";

import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { markNotificationAsReadFor } from "@/lib/notifications";

export async function getUserNotifications() {
  const user = await getCurrentUser();

  if (!user) {
    return [];
  }

  const notifications = await prisma.notification.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      message: true,
      createdAt: true,
      isRead: true,
    },
  });

  return notifications;
}

// Anonymous callers and other users' notifications get the same answer as an
// unknown ID, so the response does not reveal whether a notification exists.
export async function markNotificationAsRead(id: string) {
  const user = await getCurrentUser();
  if (!user || typeof id !== "string" || !id) return { success: false };
  try {
    return { success: await markNotificationAsReadFor(prisma, user.id, id) };
  } catch (error) {
    console.error("Failed to mark notification as read:", error);
    return { success: false };
  }
}
