"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const NavigationMenu = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(({ className, children, ...props }, ref) => (
  <nav
    ref={ref}
    className={cn("flex items-center gap-6", className)}
    {...props}
  >
    {children}
  </nav>
));
NavigationMenu.displayName = "NavigationMenu";

interface NavigationItemProps {
  href: string;
  active?: boolean;
  children: React.ReactNode;
  className?: string;
}

const NavigationItem = React.forwardRef<
  HTMLAnchorElement,
  NavigationItemProps
>(({ href, active, children, className, ...props }, ref) => (
  <Link
    ref={ref}
    href={href}
    className={cn(
      "text-sm font-medium transition-all duration-200 hover:text-primary-600",
      active
        ? "text-primary-600 font-semibold"
        : "text-neutral-700 hover:text-neutral-900",
      className
    )}
    {...props}
  >
    {children}
  </Link>
));
NavigationItem.displayName = "NavigationItem";

export { NavigationMenu, NavigationItem };
