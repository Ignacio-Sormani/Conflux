"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronUp, LogOut, Menu } from "lucide-react";
import { Logo } from "@/components/logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { logout } from "@/lib/actions";
import { COMPANY_NAME } from "@/lib/constants";
import type { UserRole } from "@/lib/enums";
import {
  getNavMenu,
  isNavItemActive,
  ROLE_LABELS,
  type NavItem,
  type NavMenu,
} from "@/lib/navigation-items";
import { cn } from "@/lib/utils";

export interface AppShellUser {
  firstname: string;
  lastname: string;
  email: string;
}

interface AppShellProps {
  roleLabel: string;
  menu: NavMenu;
  user: AppShellUser | null;
  activeKey?: string;
  unreadCount?: number;
  withAccountMenu?: boolean;
  children: React.ReactNode;
}

type SidebarProps = Omit<AppShellProps, "children"> & { isActive: (item: NavItem) => boolean };

function NavList({
  items,
  isActive,
  unreadCount,
}: {
  items: NavItem[];
  isActive: (item: NavItem) => boolean;
  unreadCount?: number;
}) {
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(item);
        const showBadge = item.key === "notifications" && !!unreadCount;
        return (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-12 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors md:min-h-10",
                active
                  ? "bg-white/10 text-white"
                  : "text-neutral-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon className={cn("size-4", active ? "text-primary-400" : "text-neutral-400")} />
              <span className="flex-1">{item.title}</span>
              {showBadge && (
                <span className="rounded-full bg-secondary-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
              {active && <span className="h-5 w-1 rounded-full bg-primary-400" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function UserCard({ user, withAccountMenu }: { user: AppShellUser; withAccountMenu?: boolean }) {
  const card = (
    <>
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 text-xs font-bold text-white">
        {user.firstname[0]}
        {user.lastname[0]}
      </div>
      <div className="min-w-0 flex-1 text-left">
        <div className="truncate text-sm font-semibold text-white">
          {user.firstname} {user.lastname}
        </div>
        <div className="truncate text-xs text-neutral-400">{user.email}</div>
      </div>
    </>
  );

  if (!withAccountMenu) {
    return <div className="relative m-3 flex items-center gap-3 rounded-xl bg-brand-navy p-3">{card}</div>;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="relative m-3 flex min-h-12 items-center gap-3 rounded-xl bg-brand-navy p-3 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400">
        {card}
        <ChevronUp className="size-4 text-neutral-400" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-56 rounded-xl">
        <DropdownMenuItem
          onClick={() => logout()}
          className="min-h-12 cursor-pointer gap-2 rounded-lg text-sm text-error-600 focus:bg-error-50 focus:text-error-600 md:min-h-10"
        >
          <LogOut className="size-4" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SidebarContent({ roleLabel, menu, user, unreadCount, withAccountMenu, isActive }: SidebarProps) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-brand-night">
      <div className="brand-glow absolute -left-16 -top-24 size-64 opacity-60" />
      <div className="relative flex items-center gap-3 px-5 pb-5 pt-6">
        <Logo variant="primary" size={36} />
        <div>
          <div className="font-heading text-base font-bold tracking-wide text-white">
            {COMPANY_NAME.toUpperCase()}
          </div>
          <div className="text-[10px] font-semibold uppercase tracking-widest text-primary-400">
            {roleLabel}
          </div>
        </div>
      </div>
      <nav className="relative flex-1 space-y-6 overflow-y-auto px-3 py-2">
        <NavList items={menu.main} isActive={isActive} />
        {menu.secondary.length > 0 && (
          <>
            <div className="h-px bg-white/10" />
            <NavList items={menu.secondary} isActive={isActive} unreadCount={unreadCount} />
          </>
        )}
      </nav>
      {user && <UserCard user={user} withAccountMenu={withAccountMenu} />}
    </div>
  );
}

// Server layouts pass only the role: the menu holds icon components, which
// cannot be serialized from a Server Component into a Client Component.
export function RoleAppShell({
  role,
  user,
  children,
}: {
  role: UserRole;
  user: AppShellUser;
  children: React.ReactNode;
}) {
  return (
    <AppShell roleLabel={ROLE_LABELS[role]} menu={getNavMenu(role)} user={user} withAccountMenu>
      {children}
    </AppShell>
  );
}

export function AppShell({ children, activeKey, ...props }: AppShellProps) {
  const pathname = usePathname();
  // Keeping the path the drawer was opened on closes it after any navigation.
  const [drawerPath, setDrawerPath] = React.useState<string | null>(null);
  const drawerOpen = drawerPath === pathname;
  const setDrawerOpen = (open: boolean) => setDrawerPath(open ? pathname : null);

  const isActive = (item: NavItem) =>
    activeKey !== undefined ? item.key === activeKey : isNavItemActive(pathname, item.href);

  return (
    <div className="min-h-screen bg-neutral-50 md:flex">
      <header className="sticky top-0 z-30 flex items-center justify-between bg-brand-night px-4 py-3 md:hidden">
        <div className="flex items-center gap-2">
          <Logo variant="primary" size={28} />
          <span className="font-heading text-sm font-bold tracking-wide text-white">
            {COMPANY_NAME.toUpperCase()}
          </span>
        </div>
        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetTrigger
            aria-label="Abrir menú"
            className="flex size-12 items-center justify-center rounded-lg text-neutral-200 hover:bg-white/10"
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-72 border-none p-0">
            <SheetTitle className="sr-only">Menú</SheetTitle>
            <SidebarContent {...props} isActive={isActive} />
          </SheetContent>
        </Sheet>
      </header>

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 md:block">
        <SidebarContent {...props} isActive={isActive} />
      </aside>

      <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
