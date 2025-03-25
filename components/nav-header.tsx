"use client";

import * as React from "react";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { COMPANY_NAME, COMPANY_LOGO } from "@/lib/constants";
import { ArrowUpCircleIcon } from "lucide-react";
import { usePathname } from "next/navigation";

export function NavHeader() {
  const pathname = usePathname();
  const role = pathname.split("/")[1];
  //! Update company name and role based on user role and institution

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            size="lg"
            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <ArrowUpCircleIcon className="h-5 w-5" />
              {/* //! Add company logo */}
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold">{COMPANY_NAME}</span>
              <span className="truncate text-xs">{role}</span>
            </div>
            {/* <a href="#"> //! Add redirection?
              <ArrowUpCircleIcon className="h-5 w-5" />
              <span className="text-base font-semibold">Acme Inc.</span>
            </a> */}
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </>
  );
}
