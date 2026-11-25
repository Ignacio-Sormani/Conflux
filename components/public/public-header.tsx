"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { Logo } from "@/components/logo";
import { UserInitials } from "@/components/user-initials";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { logout } from "@/lib/actions";
import { getRoleHomePage } from "@/lib/auth-utils";
import { COMPANY_NAME } from "@/lib/constants";
import { UserRole } from "@/lib/enums";
import { getNavMenu } from "@/lib/navigation-items";
import { cn } from "@/lib/utils";

export interface PublicNavLinks {
  home: string;
  explore: string;
  plans: string;
  owners: string;
}

export interface PublicAccount {
  firstname: string;
  lastname: string;
  role: UserRole;
}

interface PublicHeaderProps {
  links: PublicNavLinks;
  account?: PublicAccount | null;
  active?: "explore";
}

function AccountBadge({ account, withName }: { account: PublicAccount; withName: boolean }) {
  const fullName = `${account.firstname} ${account.lastname}`;

  return (
    <span className="flex items-center gap-3 px-1" title={fullName}>
      <UserInitials firstname={account.firstname} lastname={account.lastname} />
      <span className={cn("text-sm font-medium text-neutral-200", !withName && "sr-only")}>
        {fullName}
      </span>
    </span>
  );
}

function AccountActions({ account, size }: { account?: PublicAccount | null; size?: "sm" }) {
  const ghost = "text-neutral-200 hover:bg-white/10 hover:text-white";

  if (!account) {
    return (
      <>
        <Button asChild variant="ghost" size={size} className={ghost}>
          <Link href="/login">Ingresar</Link>
        </Button>
        <Button asChild variant="gradient" size={size}>
          <Link href="/register">Crear cuenta</Link>
        </Button>
      </>
    );
  }

  const badge = <AccountBadge account={account} withName={!size} />;

  if (account.role === UserRole.CLIENT) {
    return (
      <>
        {badge}
        <Button variant="ghost" size={size} className={ghost} onClick={() => logout()}>
          Salir
        </Button>
      </>
    );
  }

  return (
    <>
      {badge}
      <Button asChild variant="gradient" size={size}>
        <Link href={getRoleHomePage(account.role)}>Ir al panel</Link>
      </Button>
      <Button variant="ghost" size={size} className={ghost} onClick={() => logout()}>
        Cerrar sesión
      </Button>
    </>
  );
}

const CLIENT_HEADER_KEYS = ["explore", "favorites", "bookings", "profile"];

function getNavItems(links: PublicNavLinks, account?: PublicAccount | null) {
  if (account?.role === UserRole.CLIENT) {
    const { main, secondary } = getNavMenu(UserRole.CLIENT);
    return [...main, ...secondary]
      .filter((item) => CLIENT_HEADER_KEYS.includes(item.key))
      .map(({ key, title, href }) => ({ key, label: title, href }));
  }

  return [
    { key: "explore", label: "Explorar espacios", href: links.explore },
    { key: "plans", label: "Planes", href: links.plans },
    { key: "owners", label: "Publicá tu espacio gratis", href: links.owners },
  ];
}

export function PublicHeader({ links, account, active }: PublicHeaderProps) {
  const items = getNavItems(links, account);

  return (
    <header className="relative z-20">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href={links.home} className="flex items-center gap-2.5">
          <Logo variant="primary" size={34} priority />
          <span className="font-heading text-base font-bold tracking-[0.12em] text-white">
            {COMPANY_NAME.toUpperCase()}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
          {items.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active === item.key
                  ? "bg-white/10 text-white"
                  : "text-neutral-300 hover:text-white"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <AccountActions account={account} size="sm" />
        </div>

        <Sheet>
          <SheetTrigger
            aria-label="Abrir menú"
            className="flex size-12 items-center justify-center rounded-lg text-neutral-200 hover:bg-white/10 lg:hidden"
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="right" className="w-72 border-none bg-brand-night p-0 text-white">
            <SheetTitle className="sr-only">Menú</SheetTitle>
            <div className="flex h-full flex-col gap-2 p-5 pt-14">
              {items.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className="flex min-h-12 items-center rounded-lg px-3 text-base font-medium text-neutral-200 hover:bg-white/10"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-auto flex flex-col gap-2">
                <AccountActions account={account} />
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
