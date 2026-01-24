"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { HeaderWithBreadcrumb } from "@/components/header-with-breadcrumb";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { useSession } from "next-auth/react";

export default function LoggedInLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();

  const sessionUser = session?.user as {
    firstname?: string;
    lastname?: string;
    email?: string;
  } | undefined;

  const user = sessionUser
    ? {
        firstname: sessionUser.firstname || "",
        lastname: sessionUser.lastname || "",
        email: sessionUser.email || "",
      }
    : null;

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <HeaderWithBreadcrumb />
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
