"use client";

import * as React from "react";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { Logo } from "@/components/logo";
import { COMPANY_NAME } from "@/lib/constants";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface AppSidebarProps {
  user: {
    firstname: string;
    lastname: string;
    email: string;
  } | null;
}

export function AppSidebar({ user }: AppSidebarProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const pathname = usePathname();
  const role = pathname.split("/")[1];

  React.useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Prevent body scroll when mobile menu is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const roleLabel =
    role === "client"
      ? "Organizador"
      : role === "admin"
      ? "Administrador"
      : role === "superadmin"
      ? "Super Admin"
      : "";

  return (
    <>
      {/* Mobile Header */}
      <header className="fixed left-0 right-0 top-0 z-40 md:hidden">
        <div className="border-b border-neutral-800/50 bg-neutral-950/95 backdrop-blur-xl">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              <Logo variant="primary" size={36} />
              <div>
                <div className="text-sm font-bold tracking-tight text-white">
                  {COMPANY_NAME}
                </div>
                <div className="text-[10px] font-medium uppercase tracking-widest text-neutral-400">
                  {roleLabel}
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-neutral-300 transition-all hover:bg-neutral-800 active:scale-95"
            >
              {isOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity duration-300 md:hidden",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={() => setIsOpen(false)}
      />

      {/* Mobile Sidebar Drawer */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-full w-[280px] flex-col transition-transform duration-300 ease-out md:hidden",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Dark gradient background */}
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 via-neutral-950 to-neutral-950" />

        {/* Subtle pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, hsl(197, 100%, 59%) 0.5px, transparent 0.5px)",
            backgroundSize: "20px 20px",
          }}
        />

        {/* Glow accent */}
        <div className="absolute -top-20 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-primary-500/10 blur-3xl" />

        <div className="relative flex h-full flex-col">
          {/* Logo */}
          <div className="flex items-center gap-3 px-5 pb-4 pt-5">
            <Logo variant="primary" size={40} />
            <div>
              <div className="text-sm font-bold tracking-tight text-white">
                {COMPANY_NAME}
              </div>
              <div className="text-[10px] font-medium uppercase tracking-widest text-primary-400">
                {roleLabel}
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="mx-5 h-px bg-gradient-to-r from-transparent via-neutral-700/50 to-transparent" />

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto px-3 py-4">
            <NavMain />
          </div>

          {/* User */}
          <div className="mx-3 mb-3">
            <div className="h-px bg-gradient-to-r from-transparent via-neutral-700/50 to-transparent" />
            <NavUser user={user} />
          </div>
        </div>
      </aside>

      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[260px] flex-col md:flex">
        {/* Dark gradient background */}
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-900 via-neutral-950 to-neutral-950" />

        {/* Subtle pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, hsl(197, 100%, 59%) 0.5px, transparent 0.5px)",
            backgroundSize: "20px 20px",
          }}
        />

        {/* Glow accent top */}
        <div className="absolute -top-20 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-primary-500/8 blur-3xl" />

        {/* Right border glow */}
        <div className="absolute bottom-0 right-0 top-0 w-px bg-gradient-to-b from-primary-500/20 via-neutral-700/30 to-secondary-500/20" />

        <div className="relative flex h-full flex-col">
          {/* Logo Section */}
          <div className="flex items-center gap-3 px-5 pb-5 pt-6">
            <Logo variant="primary" size={44} />
            <div>
              <div className="font-heading text-base font-bold tracking-tight text-white">
                {COMPANY_NAME}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-widest text-primary-400">
                {roleLabel}
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="mx-5 h-px bg-gradient-to-r from-transparent via-neutral-700/50 to-transparent" />

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto px-3 py-4">
            <NavMain />
          </div>

          {/* User Section */}
          <div className="mx-3 mb-3">
            <div className="h-px bg-gradient-to-r from-transparent via-neutral-700/50 to-transparent" />
            <NavUser user={user} />
          </div>
        </div>
      </aside>

      {/* Desktop Spacer */}
      <div className="hidden w-[260px] shrink-0 md:block" />

      {/* Mobile Top Spacer */}
      <div className="h-[60px] md:hidden" />
    </>
  );
}
