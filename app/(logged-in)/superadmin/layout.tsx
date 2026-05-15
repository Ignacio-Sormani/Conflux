"use client";

export default function SuperadminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-1 flex-col">
      {/* Modern gradient background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-neutral-50 via-white to-primary-50/20" />

      {/* Dot pattern overlay */}
      <div
        className="absolute inset-0 -z-10 opacity-[0.02]"
        style={{
          backgroundImage: `radial-gradient(circle, #2EC8FF 1px, transparent 1px)`,
          backgroundSize: "24px 24px",
        }}
      />

      {/* Compact Content */}
      <div className="flex flex-1 flex-col gap-4 p-3 sm:p-4 lg:p-5">
        {children}
      </div>
    </div>
  );
}
