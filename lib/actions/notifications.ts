"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { UserRole } from "@/lib/enums";
import { getNotificationsHref } from "@/lib/navigation-items";
import { objectIdSchema } from "@/lib/validations";
import { Notification } from "@/models";
import type { ActionResponse } from "./types";

const ALL_ROLES = Object.values(UserRole);

function revalidateNotifications(role: UserRole) {
  const href = getNotificationsHref(role);
  if (href) revalidatePath(href);
}

// Polled by the sidebar counter. A Server Action and not an endpoint, because
// the browser talks to the server only through Server Actions.
export async function getUnreadNotificationCount(): Promise<number | null> {
  const sessionUser = await requireRole(...ALL_ROLES);
  if (!sessionUser) return null;

  try {
    await connectToDB();
    return await Notification.countDocuments({ user: sessionUser.id, read: false });
  } catch {
    return null;
  }
}

export async function markNotificationAsRead(notificationId: string): Promise<ActionResponse> {
  const sessionUser = await requireRole(...ALL_ROLES);
  if (!sessionUser) return { success: false, message: "No autorizado" };
  if (!objectIdSchema.safeParse(notificationId).success) {
    return { success: false, message: "Notificación no encontrada" };
  }

  try {
    await connectToDB();
    // Filtering by the user keeps anyone from marking someone else's notification.
    const result = await Notification.updateOne({ _id: notificationId, user: sessionUser.id }, { read: true });
    if (result.matchedCount === 0) return { success: false, message: "Notificación no encontrada" };

    revalidateNotifications(sessionUser.role);
    return { success: true };
  } catch {
    return { success: false, message: "No se pudo marcar la notificación como leída" };
  }
}

export async function markAllNotificationsAsRead(): Promise<ActionResponse> {
  const sessionUser = await requireRole(...ALL_ROLES);
  if (!sessionUser) return { success: false, message: "No autorizado" };

  try {
    await connectToDB();
    await Notification.updateMany({ user: sessionUser.id, read: false }, { read: true });
    revalidateNotifications(sessionUser.role);
    return { success: true, message: "Marcaste todas las notificaciones como leídas" };
  } catch {
    return { success: false, message: "No se pudieron marcar las notificaciones como leídas" };
  }
}
