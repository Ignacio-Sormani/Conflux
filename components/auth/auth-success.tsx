import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AuthSuccessProps {
  subtitle: string;
  text: string;
  loginHref?: string;
}

export function AuthSuccess({ subtitle, text, loginHref = "/login" }: AuthSuccessProps) {
  return (
    <div className="space-y-8 text-center animate-in fade-in-0 zoom-in-95 duration-700">
      <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-success-500 to-success-600 shadow-2xl shadow-success-500/40">
        <CheckCircle2 className="size-11 text-white" />
      </div>

      <div className="space-y-3">
        <h1 className="font-heading text-3xl font-bold text-success-600 sm:text-4xl">¡Listo!</h1>
        <p className="text-lg font-semibold text-neutral-900">{subtitle}</p>
        <p className="mx-auto max-w-sm text-sm leading-relaxed text-neutral-600">{text}</p>
      </div>

      <div className="space-y-3 pt-2">
        <Button asChild variant="gradient" size="lg" className="w-full">
          <Link href={loginHref}>Iniciar sesión</Link>
        </Button>
        <Link
          href="/"
          className="flex min-h-12 items-center justify-center rounded-lg px-4 text-sm font-medium text-neutral-600 transition-all hover:bg-neutral-50 hover:text-primary-600"
        >
          Volver a la página principal
        </Link>
      </div>
    </div>
  );
}
