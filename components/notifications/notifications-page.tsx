import { NotificationsView } from "@/components/notifications/notifications-view";
import { getOwnNotifications } from "@/lib/data/notifications";

// The same page for every role: each one sees only their own notifications.
export async function NotificationsPage() {
  const notifications = await getOwnNotifications();
  return <NotificationsView notifications={notifications} />;
}
