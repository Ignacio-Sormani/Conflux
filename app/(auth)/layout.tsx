"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/logo";
import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-screen flex flex-col items-center justify-center gap-6">
      <Logo variant="primary" size={150} />
      <Card className="overflow-hidden h-2/3 w-2/3 max-w-96 py-0 md:w-3/4 md:max-w-192">
        <CardContent className="grid p-0 md:grid-cols-2">
          {children}
          <Image
            src="/auth.jpeg"
            width={3888}
            height={5184}
            alt="Screenshots of the dashboard project showing desktop version"
            className="hidden md:block inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
          />
        </CardContent>
      </Card>
      <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary">
        Al continuar, aceptás nuestros{" "}
        <span className="underline">Términos de Servicio</span> y{" "}
        <span className="underline">Políticas de Privacidad</span>
      </div>
    </div>
  );
}
