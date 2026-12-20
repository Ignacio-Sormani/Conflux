import Link from "next/link";
import { Logo } from "@/components/logo";
import { COMPANY_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface AuthShellProps {
  width?: "md" | "lg";
  children: React.ReactNode;
}

export function AuthShell({ width = "md", children }: AuthShellProps) {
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

        <div className={cn("my-auto w-full pt-8", width === "md" ? "max-w-md" : "max-w-lg")}>
          <div className="rounded-2xl bg-white p-6 shadow-2xl shadow-black/30 sm:p-8">{children}</div>

          <p className="mt-6 text-center text-xs text-neutral-400">
            Al continuar, aceptás nuestros{" "}
            <Link href="/terms" className="font-medium text-primary-400 hover:text-primary-300">
              Términos de Servicio
            </Link>{" "}
            y{" "}
            <Link href="/privacy" className="font-medium text-primary-400 hover:text-primary-300">
              Políticas de Privacidad
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
