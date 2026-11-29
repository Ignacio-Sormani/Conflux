"use client";

import Link from "next/link";
import { ChevronDown, ChevronUp, LogOut, User } from "lucide-react";
import { UserInitials } from "@/components/user-initials";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logout } from "@/lib/actions";
import { cn } from "@/lib/utils";

export interface AccountUser {
  firstname: string;
  lastname: string;
}

export const PROFILE_LABEL = "Mi Perfil";
export const LOGOUT_LABEL = "Cerrar sesión";

export function AccountBlock({ user, className }: { user: AccountUser; className?: string }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-3", className)}>
      <UserInitials firstname={user.firstname} lastname={user.lastname} />
      <span className="truncate text-sm font-semibold text-white">
        {user.firstname} {user.lastname}
      </span>
    </span>
  );
}

interface AccountMenuProps {
  user: AccountUser;
  profileHref?: string;
  placement: "sidebar" | "header";
}

export function AccountMenu({ user, profileHref, placement }: AccountMenuProps) {
  const inSidebar = placement === "sidebar";
  const Chevron = inSidebar ? ChevronUp : ChevronDown;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Menú de la cuenta"
        className={cn(
          "flex min-h-12 items-center gap-3 rounded-xl transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400",
          inSidebar ? "relative m-3 bg-brand-navy p-3" : "px-2 py-1.5 md:min-h-10"
        )}
      >
        <AccountBlock user={user} className="flex-1 text-left" />
        <Chevron className="size-4 shrink-0 text-neutral-400" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={inSidebar ? "top" : "bottom"}
        align={inSidebar ? "start" : "end"}
        sideOffset={8}
        className="w-56 rounded-xl"
      >
        {profileHref && (
          <DropdownMenuItem asChild className="min-h-12 cursor-pointer gap-2 rounded-lg text-sm md:min-h-10">
            <Link href={profileHref}>
              <User className="size-4" />
              {PROFILE_LABEL}
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onClick={() => logout()}
          className="min-h-12 cursor-pointer gap-2 rounded-lg text-sm text-error-600 focus:bg-error-50 focus:text-error-600 md:min-h-10"
        >
          <LogOut className="size-4" />
          {LOGOUT_LABEL}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
