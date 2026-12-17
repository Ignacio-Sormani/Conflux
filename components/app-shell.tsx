"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { AccountBlock, AccountMenu, type AccountUser } from "@/components/account-menu";
import { Logo } from "@/components/logo";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { COMPANY_NAME } from "@/lib/constants";
import type { UserRole } from "@/lib/enums";
import { UnreadCountProvider, useUnreadCount } from "@/components/notifications/unread-count-provider";
import {
  getNavMenu,
  getNotificationsHref,
  getProfileHref,
  isNavItemActive,
  ROLE_LABELS,
  type NavItem,
  type NavMenu,
} from "@/lib/navigation-items";
import { cn } from "@/lib/utils";

export type AppShellUser = AccountUser;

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
                <span
                  aria-label={`${unreadCount} sin leer`}
                  className="rounded-full bg-secondary-500 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums"
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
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

function UserCard({ user, menu, withAccountMenu }: { user: AppShellUser; menu: NavMenu; withAccountMenu?: boolean }) {
  if (!withAccountMenu) {
    return <AccountBlock user={user} className="relative m-3 rounded-xl bg-brand-navy p-3" />;
  }

  return <AccountMenu user={user} profileHref={getProfileHref(menu)} placement="sidebar" />;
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
      {user && <UserCard user={user} menu={menu} withAccountMenu={withAccountMenu} />}
    </div>
  );
}

// Server layouts pass only the role: the menu holds icon components, which
// cannot be serialized from a Server Component into a Client Component.
export function RoleAppShell({
  role,
  user,
  unreadCount,
  children,
}: {
  role: UserRole;
  user: AppShellUser;
  unreadCount: number;
  children: React.ReactNode;
}) {
  return (
    <UnreadCountProvider initialCount={unreadCount} notificationsHref={getNotificationsHref(role)}>
      <RoleAppShellContent role={role} user={user}>
        {children}
      </RoleAppShellContent>
    </UnreadCountProvider>
  );
}

function RoleAppShellContent({ role, user, children }: { role: UserRole; user: AppShellUser; children: React.ReactNode }) {
  const { count } = useUnreadCount();
  return (
    <AppShell roleLabel={ROLE_LABELS[role]} menu={getNavMenu(role)} user={user} unreadCount={count} withAccountMenu>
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
    activeKey !== undefined
      ? item.key === activeKey
      : [item.href, ...(item.alsoActiveOn ?? [])].some((href) => isNavItemActive(pathname, href));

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
