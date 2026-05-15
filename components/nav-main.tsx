"use client";

import { UserRole } from "@/lib/enums";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState, useEffect } from "react";
import { getSidebarItems, type NavItem } from "@/lib/navigation-items";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

function isItemActive(pathname: string, url: string): boolean {
  const cleanPath = pathname.split("?")[0];
  return cleanPath === url;
}

function isParentActive(pathname: string, item: NavItem): boolean {
  const cleanPath = pathname.split("?")[0];
  if (cleanPath === item.url) return true;
  if (item.children?.some((child) => cleanPath === child.url)) return true;
  return false;
}

function NavItemLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const isActive = isItemActive(pathname, item.url);
  const hasChildren = item.children && item.children.length > 0;
  const parentActive = hasChildren && isParentActive(pathname, item);

  const [isExpanded, setIsExpanded] = useState(parentActive);

  useEffect(() => {
    if (parentActive) setIsExpanded(true);
  }, [parentActive]);

  const active = hasChildren ? parentActive : isActive;

  return (
    <div>
      <div className="relative flex items-center">
        <Link
          href={item.url}
          className={cn(
            "group relative flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
            active
              ? "bg-gradient-to-r from-primary-500/15 to-primary-500/5 text-white"
              : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
          )}
        >
          {/* Active indicator bar */}
          {active && (
            <div className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-primary-400 to-primary-500 shadow-sm shadow-primary-500/50" />
          )}

          {/* Icon container */}
          <div
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200",
              active
                ? "bg-primary-500/20 text-primary-400 shadow-sm shadow-primary-500/10"
                : "text-neutral-500 group-hover:bg-white/5 group-hover:text-neutral-300"
            )}
          >
            {item.icon && <item.icon className="h-[18px] w-[18px]" />}
          </div>

          {/* Label */}
          <span className="flex-1">{item.title}</span>

          {/* Active dot (only for leaf items) */}
          {active && !hasChildren && (
            <div className="h-1.5 w-1.5 rounded-full bg-primary-400 shadow-sm shadow-primary-400/50" />
          )}
        </Link>

        {/* Expand/collapse toggle */}
        {hasChildren && (
          <button
            onClick={(e) => {
              e.preventDefault();
              setIsExpanded((prev) => !prev);
            }}
            className="absolute right-2 flex h-6 w-6 items-center justify-center rounded-md text-neutral-500 transition-all hover:bg-white/10 hover:text-neutral-300"
          >
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-200",
                isExpanded && "rotate-180"
              )}
            />
          </button>
        )}
      </div>

      {/* Children */}
      {hasChildren && (
        <div
          className={cn(
            "overflow-hidden transition-all duration-200",
            isExpanded ? "mt-1 max-h-96 opacity-100" : "max-h-0 opacity-0"
          )}
        >
          <div className="ml-6 space-y-0.5 border-l border-neutral-800 pl-3">
            {item.children!.map((child) => {
              const childActive = isItemActive(pathname, child.url);

              return (
                <Link
                  key={child.name}
                  href={child.url}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all duration-200",
                    childActive
                      ? "bg-primary-500/10 text-primary-300"
                      : "text-neutral-500 hover:bg-white/5 hover:text-neutral-300"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-all",
                      childActive
                        ? "bg-primary-500/15 text-primary-400"
                        : "text-neutral-600 group-hover:text-neutral-400"
                    )}
                  >
                    <child.icon className="h-3.5 w-3.5" />
                  </div>
                  <span>{child.title}</span>
                  {childActive && (
                    <div className="ml-auto h-1 w-1 rounded-full bg-primary-400" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function NavMain() {
  const pathname = usePathname();
  const role = pathname.split("/")[1];
  const items = getSidebarItems(role as UserRole);

  return (
    <nav className="space-y-1">
      {items.map((item) => (
        <NavItemLink key={item.name} item={item} pathname={pathname} />
      ))}
    </nav>
  );
}
