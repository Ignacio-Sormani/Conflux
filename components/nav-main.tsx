"use client";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { UserRole } from "@/lib/enums";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { getSidebarItems } from "@/lib/navigation-items";

export function NavMain() {
  const pathname = usePathname();
  const role = pathname.split("/")[1];
  const items = getSidebarItems(role as UserRole);

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Plataforma</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton
              tooltip={item.title}
              isActive={pathname.split("?")[0] === item.url}
            >
              {item.icon && <item.icon />}
              <Link href={item.url}>{item.title}</Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
