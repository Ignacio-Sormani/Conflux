"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { HeaderWithBreadcrumb } from "@/components/header-with-breadcrumb";
import { useSession } from "next-auth/react";

export default function LoggedInLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();

  const sessionUser = session?.user as
    | {
        firstname?: string;
        lastname?: string;
        email?: string;
      }
    | undefined;

  const user = sessionUser
    ? {
        firstname: sessionUser.firstname || "",
        lastname: sessionUser.lastname || "",
        email: sessionUser.email || "",
      }
    : null;

  return (
    <div className="flex min-h-screen bg-neutral-50">
      <AppSidebar user={user} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <HeaderWithBreadcrumb />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
