"use client";

import { MobileSidebar } from "@/components/mobile-sidebar";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-1 flex-col">
      {/* Layered background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-neutral-50 via-white to-primary-50/20" />

      {/* Subtle mesh pattern */}
      <div
        className="absolute inset-0 -z-10 opacity-[0.015]"
        style={{
          backgroundImage: `radial-gradient(circle, hsl(197, 100%, 59%) 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
        }}
      />

      {/* Content */}
      <div className="flex flex-1 flex-col gap-4 p-4 pb-0 sm:p-5 lg:p-6">
        {children}
      </div>

      <MobileSidebar />
    </div>
  );
}
