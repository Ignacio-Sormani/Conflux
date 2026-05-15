"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, Settings, User, ChevronUp } from "lucide-react";
import { logout } from "@/lib/actions";
import { useRouter } from "next/navigation";

interface NavUserProps {
  user: {
    firstname: string;
    lastname: string;
    email: string;
  } | null;
}

export function NavUser({ user }: NavUserProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
  };

  if (!user) {
    return null;
  }

  const initials =
    `${user.firstname?.[0] || ""}${user.lastname?.[0] || ""}`.toUpperCase();
  const fullName = `${user.firstname} ${user.lastname}`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex w-full items-center gap-3 rounded-xl p-3 transition-all duration-200 hover:bg-white/5 focus:outline-none">
          {/* Avatar */}
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 shadow-md shadow-primary-500/20">
            <span className="text-xs font-bold text-white">{initials}</span>
            {/* Online indicator */}
            <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-neutral-950 bg-success-500" />
          </div>

          {/* User Info */}
          <div className="flex flex-1 flex-col overflow-hidden text-left">
            <span className="truncate text-sm font-semibold text-neutral-200">
              {fullName}
            </span>
            <span className="truncate text-[11px] text-neutral-500">
              {user.email}
            </span>
          </div>

          {/* Chevron */}
          <ChevronUp className="h-4 w-4 text-neutral-600" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        side="top"
        align="start"
        className="w-56 rounded-xl border-neutral-200 shadow-xl"
        sideOffset={8}
      >
        <DropdownMenuLabel>
          <div className="flex items-center gap-3 py-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500">
              <span className="text-xs font-bold text-white">{initials}</span>
            </div>
            <div className="flex flex-col">
              <p className="text-sm font-semibold text-neutral-900">
                {fullName}
              </p>
              <p className="text-[11px] text-neutral-500">{user.email}</p>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => router.push("/profile")}
          className="cursor-pointer gap-2 rounded-lg py-2 text-sm"
        >
          <User className="h-4 w-4 text-neutral-500" />
          Perfil
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => router.push("/settings")}
          className="cursor-pointer gap-2 rounded-lg py-2 text-sm"
        >
          <Settings className="h-4 w-4 text-neutral-500" />
          Configuraci&oacute;n
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleLogout}
          className="cursor-pointer gap-2 rounded-lg py-2 text-sm text-error-600 focus:bg-error-50 focus:text-error-600"
        >
          <LogOut className="h-4 w-4" />
          Cerrar Sesi&oacute;n
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
