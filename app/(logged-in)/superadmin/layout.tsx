"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { HeaderWithBreadcrumb } from "@/components/header-with-breadcrumb";

export default function SuperadminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>;
}
