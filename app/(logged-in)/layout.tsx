import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { RoleAppShell } from "@/components/app-shell";

export default async function LoggedInLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const user = session?.user;
  if (!user?.role) redirect("/login");

  return (
    <RoleAppShell
      role={user.role}
      user={{ firstname: user.firstname, lastname: user.lastname, email: user.email ?? "" }}
    >
      {children}
    </RoleAppShell>
  );
}
