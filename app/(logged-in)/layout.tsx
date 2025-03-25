"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { HeaderWithBreadcrumb } from "@/components/header-with-breadcrumb";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function LoginForm({ children }: React.ComponentProps<"div">) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <HeaderWithBreadcrumb />
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
