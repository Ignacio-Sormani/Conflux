"use client";

import React, { useState } from "react";
import { useFormState } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/logo";
import Link from "next/link";
import { Mail, KeyRound, LogIn, AlertCircle, CheckCircle2, Eye, EyeOff, Lock } from "lucide-react";
import { login } from "@/lib/actions";
import { cn } from "@/lib/utils";

const LoginForm = () => {
  const [state, formAction] = useFormState(login, null);
  const [showPassword, setShowPassword] = useState(false);
  //! Add redirection

  return (
    <div className="fixed inset-0 overflow-y-auto overflow-x-hidden">
      {/* Animated gradient background - fixed position */}
      <div className="fixed inset-0 bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30 transition-all duration-1000 -z-10">
        {/* Animated orbs */}
        <div className="absolute -top-40 -right-40 size-80 rounded-full bg-gradient-to-br from-primary-400/20 to-primary-600/20 blur-3xl animate-pulse-slow" />
        <div className="absolute -bottom-40 -left-40 size-96 rounded-full bg-gradient-to-tr from-secondary-400/15 to-secondary-600/15 blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
      </div>

      {/* Main content container */}
      <div className="relative flex min-h-screen items-center justify-center p-4 py-24">
        {/* Logo - floating top */}
        <div className="absolute left-1/2 top-8 -translate-x-1/2 animate-in fade-in-0 slide-in-from-top-4 duration-700 z-0">
          <Logo variant="primary" size={140} />
        </div>

        {/* Main card with glassmorphism */}
        <div className="w-full max-w-md animate-in fade-in-0 zoom-in-95 duration-700 slide-in-from-bottom-8 my-auto relative z-10">
          <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/80 p-8 shadow-2xl backdrop-blur-xl">
            {/* Decorative gradient bar */}
            <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-primary-500 via-secondary-500 to-primary-500 bg-[length:200%_100%] animate-shimmer-slow" />

            {/* Lock icon decoration */}
            <div className="absolute -right-8 -top-8 rotate-12 opacity-5">
              <Lock className="size-32 text-primary-600" />
            </div>

            <form action={formAction} className="space-y-6 animate-in fade-in-0 slide-in-from-right-4 duration-500">
              <div className="space-y-3 text-center">
                <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-500/30">
                  <LogIn className="size-8 text-white" />
                </div>
                <h1 className="bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 bg-clip-text text-3xl font-bold text-transparent">
                  Iniciar Sesión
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
                    maxLength={254}
                    required
                    leftIcon={<Mail />}
                    inputSize="lg"
                    className="shadow-sm"
                    variant={state && !state.success ? "error" : "default"}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-sm font-semibold text-neutral-700">
                      Contraseña
                    </Label>
                    <Link
                      href="/recover"
                      className="text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors"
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
                        className="text-neutral-500 hover:text-neutral-700 transition-colors focus:outline-none -m-2 p-2"
                        tabIndex={-1}
                        aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    }
                    inputSize="lg"
                    className="shadow-sm"
                    variant={state && !state.success ? "error" : "default"}
                  />
                </div>

                {state?.message && (
                  <div
                    className={cn(
                      "flex items-center gap-1.5 rounded-md px-3 py-2 text-xs animate-in slide-in-from-top-1",
                      state.success
                        ? "bg-success-50 text-success-700"
                        : "bg-error-50 text-error-700"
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

              <div className="pt-2 space-y-4">
                <Button
                  type="submit"
                  variant="gradient"
                  size="lg"
                  className="w-full shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 transition-all"
                >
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
                      href="/register"
                      className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
                    >
                      Registrate aquí
                    </Link>
                  </div>
                  <div className="text-center">
                    <Link
                      href="/"
                      className="text-sm text-neutral-500 hover:text-primary-600 transition-colors"
                    >
                      Volver a la página principal
                    </Link>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Terms footer */}
          <div className="mt-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-700 delay-200">
            <p className="text-center text-xs text-neutral-600/80">
              Al continuar, aceptas nuestros{" "}
              <Link href="#" className="font-medium text-primary-600 hover:text-primary-700 transition-colors">
                Términos de Servicio
              </Link>{" "}
              y{" "}
              <Link href="#" className="font-medium text-primary-600 hover:text-primary-700 transition-colors">
                Políticas de Privacidad
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Custom animations */}
      <style jsx global>{`
        @keyframes shimmer-slow {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        @keyframes pulse-slow {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.05);
          }
        }

        .animate-shimmer-slow {
          animation: shimmer-slow 8s linear infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }

        /* Glassmorphism enhancements */
        @supports (backdrop-filter: blur(20px)) {
          .backdrop-blur-xl {
            backdrop-filter: blur(20px) saturate(180%);
          }
        }
      `}</style>
    </div>
  );
};

export default LoginForm;
