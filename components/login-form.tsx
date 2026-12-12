"use client";

import React, { useState, useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/auth-shell";
import Link from "next/link";
import { Mail, KeyRound, AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { login } from "@/lib/actions";
import { emailSchema, getFieldError } from "@/lib/validations";
import { cn } from "@/lib/utils";

interface LoginErrors {
  email?: string;
  password?: string;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
      <AlertCircle className="size-3.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

const LoginForm = ({ callbackUrl }: { callbackUrl?: string }) => {
  const [state, formAction, isPending] = useActionState(login, null);
  const [showPassword, setShowPassword] = useState(false);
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
        <div className="space-y-2 text-center">
          <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">
            Iniciar sesión
          </h1>
          <p className="text-sm leading-relaxed text-neutral-600">
            Ingresá tus credenciales para acceder a tu cuenta
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-semibold text-neutral-700">
              Email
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
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Ingresá tu contraseña"
              maxLength={128}
              required
              leftIcon={<KeyRound />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="-m-2 p-2 text-neutral-500 transition-colors hover:text-neutral-700 focus:outline-none"
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              }
              inputSize="lg"
              variant={errors.password || hasServerError ? "error" : "default"}
              onChange={() => {
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
            />
            <FieldError message={errors.password} />
          </div>

          {state?.message && (
            <div
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-2 text-xs animate-in slide-in-from-top-1",
                state.success ? "bg-success-50 text-success-700" : "bg-error-50 text-error-700"
              )}
            >
              {state.success ? (
                <CheckCircle2 className="size-3.5 shrink-0" />
              ) : (
                <AlertCircle className="size-3.5 shrink-0" />
              )}
              <span>{state.message}</span>
            </div>
          )}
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
