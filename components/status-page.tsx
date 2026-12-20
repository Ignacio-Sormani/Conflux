import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { COMPANY_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface StatusCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
}

// Tells why there is nothing to show and leads back to the home page.
export function StatusCard({ icon: Icon, title, description, className }: StatusCardProps) {
  return (
    <div className={cn("flex flex-col items-center rounded-2xl bg-white p-6 text-center sm:p-8", className)}>
      <div className="flex size-12 items-center justify-center rounded-full bg-warning-50 text-warning-600">
        <Icon className="size-6" />
      </div>
      <h1 className="mt-4 font-heading text-xl font-bold text-neutral-900 sm:text-2xl">{title}</h1>
      <p className="mt-2 text-sm text-neutral-600">{description}</p>
      <Button asChild variant="gradient" size="lg" className="mt-6 w-full sm:w-auto">
        <Link href="/">Volver al inicio</Link>
      </Button>
    </div>
  );
}

// The same card on a full page with the brand background, for pages outside the app shell.
export function StatusPage(props: Omit<StatusCardProps, "className">) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-brand">
      <div className="brand-glow absolute -top-32 left-1/2 size-[36rem] -translate-x-1/2" />

      <div className="relative flex min-h-screen flex-col items-center px-4 py-8 sm:py-12">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo variant="primary" size={40} priority />
          <span className="font-heading text-lg font-bold tracking-[0.12em] text-white">
            {COMPANY_NAME.toUpperCase()}
          </span>
        </Link>

        <div className="my-auto w-full max-w-md pt-8">
          <StatusCard {...props} className="shadow-2xl shadow-black/30" />
        </div>
      </div>
    </div>
  );
}
