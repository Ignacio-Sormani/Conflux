import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { RoleAppShell } from "@/components/app-shell";
import { getOwnUnreadCount } from "@/lib/data/notifications";

export default async function LoggedInLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const user = session?.user;
  if (!user?.role || !user.id) redirect("/login");

  const unreadCount = await getOwnUnreadCount(user.id);

  return (
    <RoleAppShell
      role={user.role}
      user={{ firstname: user.firstname, lastname: user.lastname }}
      unreadCount={unreadCount}
    >
      {children}
    </RoleAppShell>
  );
}
