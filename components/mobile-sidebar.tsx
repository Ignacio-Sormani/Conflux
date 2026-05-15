"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getSidebarItems, type NavItem } from "@/lib/navigation-items";
import { UserRole } from "@/lib/enums";
import { cn } from "@/lib/utils";

function isMobileItemActive(pathname: string, item: NavItem): boolean {
  const cleanPath = pathname.split("?")[0];
  if (cleanPath === item.url) return true;
  if (item.children?.some((child) => cleanPath === child.url)) return true;
  return false;
}

export function MobileSidebar() {
  const pathname = usePathname();
  const role = pathname.split("/")[1] as UserRole;
  const items = getSidebarItems(role);

  return (
    <>
      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
        {/* Top border glow */}
        <div className="h-px bg-gradient-to-r from-transparent via-primary-500/30 to-transparent" />

        <div className="border-t border-neutral-800/50 bg-neutral-950/95 backdrop-blur-xl">
          <div className="flex items-center justify-around px-1 pb-[env(safe-area-inset-bottom)] pt-1">
            {items.slice(0, 5).map((item) => {
              const isActive = isMobileItemActive(pathname, item);
              const Icon = item.icon;

              return (
                <Link
                  key={item.url}
                  href={item.url}
                  className={cn(
                    "relative flex flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-2 transition-all duration-200",
                    isActive
                      ? "text-primary-400"
                      : "text-neutral-500 active:text-neutral-300"
                  )}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute -top-1 left-1/2 h-[3px] w-8 -translate-x-1/2 rounded-full bg-gradient-to-r from-primary-400 to-primary-500 shadow-sm shadow-primary-500/50" />
                  )}

                  <div
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-lg transition-all",
                      isActive && "bg-primary-500/15"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5 transition-transform",
                        isActive && "scale-105"
                      )}
                    />
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-medium",
                      isActive && "font-semibold"
                    )}
                  >
                    {item.title}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Spacer */}
      <div className="h-20 md:hidden" />
    </>
  );
}
