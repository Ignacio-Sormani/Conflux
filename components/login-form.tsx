"use client";

import React, { useState, useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/auth-shell";
import { AuthHeader } from "@/components/auth/auth-header";
import { FieldError } from "@/components/auth/field-error";
import { PasswordInput } from "@/components/auth/password-input";
import Link from "next/link";
import { LogIn, Mail } from "lucide-react";
import { login } from "@/lib/actions";
import { emailSchema, getFieldError } from "@/lib/validations";

interface LoginErrors {
  email?: string;
  password?: string;
}

const LoginForm = ({ callbackUrl }: { callbackUrl?: string }) => {
  const [state, formAction, isPending] = useActionState(login, null);
  const [errors, setErrors] = useState<LoginErrors>({});
  const registerHref = callbackUrl
    ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/register";
  const hasServerError = state ? !state.success : false;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget);
    const next: LoginErrors = {
      email: getFieldError(emailSchema, String(data.get("email") ?? "")),
      password: data.get("password") ? undefined : "La contraseña es requerida",
    };
    setErrors(next);
    if (next.email || next.password) event.preventDefault();
  };

  return (
    <AuthShell>
      <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-6">
        {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
        <AuthHeader icon={LogIn} title="Iniciar Sesión">
          Ingresá tus credenciales para acceder a tu cuenta
        </AuthHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-semibold text-neutral-700">
              Dirección de email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="nombre.apellido@example.com"
              defaultValue={state?.fields?.email}
              maxLength={254}
              required
              leftIcon={<Mail />}
              inputSize="lg"
              className="shadow-sm"
              variant={errors.email || hasServerError ? "error" : "default"}
              onChange={() => {
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
            />
            <FieldError message={errors.email} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-sm font-semibold text-neutral-700">
                Contraseña
              </Label>
              <Link
                href="/recover"
                className="text-xs font-medium text-primary-600 transition-colors hover:text-primary-700"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <PasswordInput
              id="password"
              name="password"
              placeholder="Ingresá tu contraseña"
              maxLength={128}
              required
              variant={errors.password || hasServerError ? "error" : "default"}
              onChange={() => {
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
            />
            <FieldError message={errors.password} />
          </div>

          <FieldError message={state?.message} />
        </div>

        <div className="space-y-4 pt-2">
          <Button type="submit" variant="gradient" size="lg" className="w-full" disabled={isPending}>
            Ingresar
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-neutral-500">o</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-center text-sm text-neutral-600">
              ¿No tenés una cuenta?{" "}
              <Link
                href={registerHref}
                className="font-semibold text-primary-600 transition-colors hover:text-primary-700"
              >
                Registrate aquí
              </Link>
            </div>
            <div className="text-center text-sm text-neutral-600">
              ¿Tenés que activar tu cuenta?{" "}
              <Link
                href="/activate"
                className="font-semibold text-primary-600 transition-colors hover:text-primary-700"
              >
                Activar cuenta
              </Link>
            </div>
            <div className="text-center">
              <Link href="/" className="text-sm text-neutral-500 transition-colors hover:text-primary-600">
                Volver a la página principal
              </Link>
            </div>
          </div>
        </div>
      </form>
    </AuthShell>
  );
};

export default LoginForm;
