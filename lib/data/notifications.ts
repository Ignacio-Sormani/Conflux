import { auth } from "@/auth";
import { connectToDB } from "@/lib/database";
import type { NotificationType } from "@/lib/enums";
import { Notification } from "@/models";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
}

interface LeanNotification {
  _id: { toString(): string };
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: Date;
}

// The notifications of the signed-in user, newest first.
export async function getOwnNotifications(): Promise<NotificationItem[]> {
  const id = (await auth())?.user?.id;
  if (!id) return [];

  await connectToDB();
  const notifications = await Notification.find({ user: id })
    .select("title message type read createdAt")
    .sort({ createdAt: -1 })
    .lean<LeanNotification[]>();

  return notifications.map((notification) => ({
    id: notification._id.toString(),
    title: notification.title,
    message: notification.message,
    type: notification.type,
    read: notification.read,
    createdAt: notification.createdAt.toISOString(),
  }));
}

// The first value of the sidebar counter; the sidebar then keeps it up to date.
export async function getOwnUnreadCount(userId: string) {
  await connectToDB();
  return Notification.countDocuments({ user: userId, read: false });
}
