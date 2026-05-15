"use client";

import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/logo";
import Link from "next/link";
import {
  Mail,
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Sparkles,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Step = "email" | "code" | "password" | "success";

interface FormState {
  email: string;
  code: string[];
  newPassword: string;
  confirmPassword: string;
}

interface ErrorState {
  email?: string;
  code?: string;
  newPassword?: string;
  confirmPassword?: string;
  general?: string;
}

const RecoverPasswordForm = () => {
  const [step, setStep] = useState<Step>("email");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<ErrorState>({});
  const [formData, setFormData] = useState<FormState>({
    email: "",
    code: ["", "", "", "", "", ""],
    newPassword: "",
    confirmPassword: "",
  });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const codeInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setErrors((prev) => ({ ...prev, email: "El email es requerido" }));
      return false;
    }
    if (!emailRegex.test(email)) {
      setErrors((prev) => ({ ...prev, email: "Email inválido" }));
      return false;
    }
    setErrors((prev) => ({ ...prev, email: undefined }));
    return true;
  };

  const validateCode = (code: string[]): boolean => {
    const codeString = code.join("");
    if (codeString.length !== 6) {
      setErrors((prev) => ({ ...prev, code: "El código debe tener 6 caracteres" }));
      return false;
    }
    setErrors((prev) => ({ ...prev, code: undefined }));
    return true;
  };

  const validateNewPassword = (password: string): boolean => {
    if (!password) {
      setErrors((prev) => ({
        ...prev,
        newPassword: "La contraseña es requerida",
      }));
      return false;
    }

    if (password.length < 8) {
      setErrors((prev) => ({
        ...prev,
        newPassword: "La contraseña debe tener al menos 8 caracteres",
      }));
      return false;
    }

    if (!/(?=.*[a-z])/.test(password)) {
      setErrors((prev) => ({
        ...prev,
        newPassword: "Debe incluir al menos una letra minúscula",
      }));
      return false;
    }

    if (!/(?=.*[A-Z])/.test(password)) {
      setErrors((prev) => ({
        ...prev,
        newPassword: "Debe incluir al menos una letra mayúscula",
      }));
      return false;
    }

    if (!/(?=.*\d)/.test(password)) {
      setErrors((prev) => ({
        ...prev,
        newPassword: "Debe incluir al menos un número",
      }));
      return false;
    }

    setErrors((prev) => ({ ...prev, newPassword: undefined }));
    return true;
  };

  const validateConfirmPassword = (confirmPassword: string): boolean => {
    if (!confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: "Debes confirmar tu contraseña",
      }));
      return false;
    }

    if (formData.newPassword !== confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: "Las contraseñas no coinciden",
      }));
      return false;
    }

    setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
    return true;
  };

  const validatePasswords = (): boolean => {
    const isNewPasswordValid = validateNewPassword(formData.newPassword);
    const isConfirmPasswordValid = validateConfirmPassword(formData.confirmPassword);
    return isNewPasswordValid && isConfirmPasswordValid;
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(formData.email)) return;

    setLoading(true);
    setErrors({});

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    //! Implement actual API call to send recovery code
    // const response = await fetch('/api/auth/recover/send-code', {
    //   method: 'POST',
    //   body: JSON.stringify({ email: formData.email })
    // });

    setLoading(false);
    setStep("code");
  };

  const handleCodeChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newCode = [...formData.code];
    newCode[index] = value.slice(-1);
    setFormData((prev) => ({ ...prev, code: newCode }));
    setErrors((prev) => ({ ...prev, code: undefined }));

    if (value && index < 5) {
      codeInputRefs.current[index + 1]?.focus();
    }
  };

  const handleCodeKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !formData.code[index] && index > 0) {
      codeInputRefs.current[index - 1]?.focus();
    }
  };

  const handleCodePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);
    if (!/^\d+$/.test(pastedData)) return;

    const newCode = pastedData.split("").concat(Array(6).fill("")).slice(0, 6);
    setFormData((prev) => ({ ...prev, code: newCode }));
    setErrors((prev) => ({ ...prev, code: undefined }));

    const nextEmptyIndex = newCode.findIndex((digit) => !digit);
    const focusIndex = nextEmptyIndex === -1 ? 5 : nextEmptyIndex;
    codeInputRefs.current[focusIndex]?.focus();
  };

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCode(formData.code)) return;

    setLoading(true);
    setErrors({});

    // Simulate API call to verify code
    await new Promise((resolve) => setTimeout(resolve, 1200));

    //! Implement actual API call to verify code
    // const response = await fetch('/api/auth/recover/verify-code', {
    //   method: 'POST',
    //   body: JSON.stringify({ email: formData.email, code: formData.code.join('') })
    // });

    // Simulate error for demo (remove in production)
    const mockCodeValid = formData.code.join("") === "123456";

    if (!mockCodeValid) {
      setErrors({ code: "Código inválido. Intenta nuevamente." });
      setLoading(false);
      return;
    }

    setLoading(false);
    setStep("password");
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePasswords()) return;

    setLoading(true);
    setErrors({});

    // Simulate API call to reset password
    await new Promise((resolve) => setTimeout(resolve, 1500));

    //! Implement actual API call to reset password
    // const response = await fetch('/api/auth/recover/reset-password', {
    //   method: 'POST',
    //   body: JSON.stringify({
    //     email: formData.email,
    //     code: formData.code.join(''),
    //     newPassword: formData.newPassword
    //   })
    // });

    setLoading(false);
    setStep("success");
  };

  const renderStepIndicator = () => {
    const steps = [
      { id: "email", label: "Email", icon: Mail },
      { id: "code", label: "Código", icon: ShieldCheck },
      { id: "password", label: "Contraseña", icon: KeyRound },
    ];

    const currentStepIndex = steps.findIndex((s) => s.id === step);

    return (
      <div className="mb-10 flex items-center justify-between px-2">
        {steps.map((s, index) => {
          const isActive = s.id === step;
          const isCompleted = index < currentStepIndex;
          const Icon = s.icon;

          return (
            <React.Fragment key={s.id}>
              <div className="flex flex-col items-center gap-2 flex-1">
                <div className="relative">
                  {isActive && (
                    <div className="absolute inset-0 animate-ping-slow rounded-full bg-primary-400/40" />
                  )}
                  <div
                    className={cn(
                      "relative flex size-11 items-center justify-center rounded-full transition-all duration-500",
                      isActive &&
                        "bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-500/40 scale-110",
                      isCompleted && "bg-gradient-to-br from-success-500 to-success-600 shadow-md shadow-success-500/30",
                      !isActive && !isCompleted && "bg-neutral-200"
                    )}
                  >
                    <Icon
                      className={cn(
                        "transition-all duration-500",
                        isActive && "size-6 text-white",
                        isCompleted && "size-5 text-white",
                        !isActive && !isCompleted && "size-5 text-neutral-400"
                      )}
                    />
                  </div>
                </div>
                <span
                  className={cn(
                    "text-[10px] font-semibold transition-all duration-500 text-center",
                    isActive && "text-primary-600 scale-105",
                    isCompleted && "text-success-600",
                    !isActive && !isCompleted && "text-neutral-400"
                  )}
                >
                  {s.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className="flex-1 px-2 pb-6">
                  <div
                    className={cn(
                      "h-1 rounded-full transition-all duration-500",
                      isCompleted
                        ? "bg-gradient-to-r from-success-500 to-success-600 shadow-sm"
                        : index < currentStepIndex
                        ? "bg-neutral-300"
                        : "bg-neutral-200"
                    )}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  const renderEmailStep = () => (
    <form onSubmit={handleEmailSubmit} className="space-y-6 animate-in fade-in-0 slide-in-from-right-4 duration-500">
      <div className="space-y-3 text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-500/30">
          <Mail className="size-8 text-white" />
        </div>
        <h1 className="bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 bg-clip-text text-3xl font-bold text-transparent">
          Recuperar Contraseña
        </h1>
        <p className="text-sm leading-relaxed text-neutral-600">
          Ingresá tu email y te enviaremos un código de verificación para restablecer tu acceso
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-semibold text-neutral-700">
          Dirección de email
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="nombre.apellido@example.com"
          value={formData.email}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, email: e.target.value }))
          }
          onBlur={() => validateEmail(formData.email)}
          variant={errors.email ? "error" : "default"}
          leftIcon={<Mail />}
          disabled={loading}
          inputSize="lg"
          className="transition-all duration-200 shadow-sm"
        />
        {errors.email && (
          <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
            <AlertCircle className="size-3.5 shrink-0" />
            <span>{errors.email}</span>
          </div>
        )}
      </div>

      <div className="pt-2 space-y-3">
        <Button
          type="submit"
          variant="gradient"
          size="lg"
          className="w-full shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 transition-all"
          disabled={loading}
          loading={loading}
        >
          {loading ? "Enviando código..." : "Enviar código de verificación"}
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
          <Link href="/login" className="block">
            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="w-full group"
            >
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
              Volver al inicio de sesión
            </Button>
          </Link>
          <div className="text-center">
            <Link
              href="/"
              className="text-sm text-neutral-500 hover:text-primary-600 transition-colors"
            >
              Ir a la página principal
            </Link>
          </div>
        </div>
      </div>
    </form>
  );

  const renderCodeStep = () => (
    <form onSubmit={handleCodeSubmit} className="space-y-6 animate-in fade-in-0 slide-in-from-right-4 duration-500">
      <div className="space-y-3 text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-secondary-500 to-secondary-600 shadow-lg shadow-secondary-500/30 animate-pulse-subtle">
          <ShieldCheck className="size-8 text-white" />
        </div>
        <h1 className="bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 bg-clip-text text-3xl font-bold text-transparent">
          Verificar Código
        </h1>
        <p className="text-sm leading-relaxed text-neutral-600">
          Ingresá el código de 6 dígitos que enviamos a{" "}
          <span className="block mt-1 font-semibold text-primary-600">
            {formData.email}
          </span>
        </p>
      </div>

      <div className="space-y-4">
        <Label className="block text-center text-sm font-semibold text-neutral-700">
          Código de verificación
        </Label>
        <div
          className="flex justify-center gap-2 md:gap-3"
          onPaste={handleCodePaste}
        >
          {formData.code.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (codeInputRefs.current[index] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleCodeChange(index, e.target.value)}
              onKeyDown={(e) => handleCodeKeyDown(index, e)}
              disabled={loading}
              className={cn(
                // Mobile-first: 48px minimum touch target (h-12 w-12), slightly larger on desktop
                "size-12 md:size-14 rounded-xl border-2 text-center text-2xl font-bold transition-all duration-200 shadow-sm",
                "focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:scale-110",
                digit && "border-primary-500 bg-gradient-to-br from-primary-50 to-primary-100 text-primary-700 scale-105",
                !digit && "border-neutral-300 bg-white hover:border-primary-300",
                errors.code && "border-error-500 bg-error-50 animate-shake",
                loading && "opacity-50 cursor-not-allowed"
              )}
              style={{
                animationDelay: `${index * 50}ms`,
              }}
            />
          ))}
        </div>
        {errors.code && (
          <div className="flex items-center justify-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
            <AlertCircle className="size-3.5 shrink-0" />
            <span>{errors.code}</span>
          </div>
        )}
      </div>

      <div className="space-y-3 pt-2">
        <Button
          type="submit"
          variant="gradient"
          size="lg"
          className="w-full shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 transition-all"
          disabled={loading || formData.code.some((d) => !d)}
          loading={loading}
        >
          {loading ? "Verificando código..." : "Verificar y continuar"}
        </Button>

        <button
          type="button"
          onClick={() => setStep("email")}
          className="w-full rounded-lg bg-neutral-50 px-4 py-3 md:py-2.5 text-sm font-medium text-neutral-700 transition-all hover:bg-neutral-100 disabled:opacity-50 min-h-[3rem] md:min-h-0"
          disabled={loading}
        >
          ¿No recibiste el código? <span className="text-primary-600 font-semibold">Reenviar</span>
        </button>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setStep("email")}
            className="inline-flex w-full items-center justify-center gap-1.5 text-sm text-neutral-600 transition-colors hover:text-primary-600 py-3 md:py-2 min-h-[3rem] md:min-h-0"
            disabled={loading}
          >
            <ArrowLeft className="size-4" />
            Cambiar email
          </button>
          <div className="text-center">
            <Link
              href="/"
              className="text-sm text-neutral-500 hover:text-primary-600 transition-colors"
            >
              Ir a la página principal
            </Link>
          </div>
        </div>
      </div>
    </form>
  );

  const renderPasswordStep = () => (
    <form onSubmit={handlePasswordSubmit} className="space-y-6 animate-in fade-in-0 slide-in-from-right-4 duration-500">
      <div className="space-y-3 text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-600 shadow-lg shadow-primary-500/30">
          <KeyRound className="size-8 text-white" />
        </div>
        <h1 className="bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 bg-clip-text text-3xl font-bold text-transparent">
          Nueva Contraseña
        </h1>
        <p className="text-sm leading-relaxed text-neutral-600">
          Creá una contraseña segura y memorable para proteger tu cuenta
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="newPassword" className="text-sm font-semibold text-neutral-700">
            Nueva contraseña
          </Label>
          <Input
            id="newPassword"
            name="newPassword"
            type={showNewPassword ? "text" : "password"}
            placeholder="Ingresá tu nueva contraseña"
            value={formData.newPassword}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, newPassword: e.target.value }));
              // Clear error on change to give immediate feedback
              if (errors.newPassword) {
                setErrors((prev) => ({ ...prev, newPassword: undefined }));
              }
            }}
            onBlur={() => {
              if (formData.newPassword) {
                validateNewPassword(formData.newPassword);
              }
            }}
            variant={errors.newPassword ? "error" : formData.newPassword && !errors.newPassword ? "success" : "default"}
            leftIcon={<KeyRound />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="text-neutral-500 hover:text-neutral-700 transition-colors focus:outline-none -m-2 p-2"
                tabIndex={-1}
                aria-label={showNewPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showNewPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            }
            inputSize="lg"
            disabled={loading}
            className="shadow-sm"
          />
          {errors.newPassword && (
            <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
              <AlertCircle className="size-3.5 shrink-0" />
              <span>{errors.newPassword}</span>
            </div>
          )}
          {!errors.newPassword && formData.newPassword && formData.newPassword.length >= 8 && /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.newPassword) && (
            <div className="flex items-center gap-1.5 rounded-md bg-success-50 px-3 py-2 text-xs text-success-700 animate-in slide-in-from-top-1">
              <CheckCircle2 className="size-3.5 shrink-0" />
              <span>Contraseña segura</span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="text-sm font-semibold text-neutral-700">
            Confirmar contraseña
          </Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirmá tu nueva contraseña"
            value={formData.confirmPassword}
            onChange={(e) => {
              setFormData((prev) => ({
                ...prev,
                confirmPassword: e.target.value,
              }));
              // Clear error on change
              if (errors.confirmPassword) {
                setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }
            }}
            onBlur={() => {
              if (formData.confirmPassword) {
                validateConfirmPassword(formData.confirmPassword);
              }
            }}
            variant={errors.confirmPassword ? "error" : formData.confirmPassword && formData.newPassword === formData.confirmPassword ? "success" : "default"}
            leftIcon={<KeyRound />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="text-neutral-500 hover:text-neutral-700 transition-colors focus:outline-none -m-2 p-2"
                tabIndex={-1}
                aria-label={showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showConfirmPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            }
            inputSize="lg"
            disabled={loading}
            className="shadow-sm"
          />
          {errors.confirmPassword && (
            <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
              <AlertCircle className="size-3.5 shrink-0" />
              <span>{errors.confirmPassword}</span>
            </div>
          )}
          {!errors.confirmPassword && formData.confirmPassword && formData.newPassword === formData.confirmPassword && (
            <div className="flex items-center gap-1.5 rounded-md bg-success-50 px-3 py-2 text-xs text-success-700 animate-in slide-in-from-top-1">
              <CheckCircle2 className="size-3.5 shrink-0" />
              <span>Las contraseñas coinciden</span>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-neutral-200 bg-gradient-to-br from-neutral-50 to-white p-4 shadow-sm">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-neutral-700">
            <ShieldCheck className="size-4 text-primary-600" />
            Requisitos de seguridad
          </p>
          <ul className="space-y-1.5">
            <li
              className={cn(
                "flex items-center gap-2 text-xs transition-colors",
                formData.newPassword.length >= 8
                  ? "text-success-600 font-medium"
                  : "text-neutral-500"
              )}
            >
              <div
                className={cn(
                  "size-1.5 rounded-full transition-colors",
                  formData.newPassword.length >= 8
                    ? "bg-success-500"
                    : "bg-neutral-300"
                )}
              />
              Al menos 8 caracteres
            </li>
            <li
              className={cn(
                "flex items-center gap-2 text-xs transition-colors",
                /(?=.*[A-Z])/.test(formData.newPassword)
                  ? "text-success-600 font-medium"
                  : "text-neutral-500"
              )}
            >
              <div
                className={cn(
                  "size-1.5 rounded-full transition-colors",
                  /(?=.*[A-Z])/.test(formData.newPassword)
                    ? "bg-success-500"
                    : "bg-neutral-300"
                )}
              />
              Una letra mayúscula
            </li>
            <li
              className={cn(
                "flex items-center gap-2 text-xs transition-colors",
                /(?=.*[a-z])/.test(formData.newPassword)
                  ? "text-success-600 font-medium"
                  : "text-neutral-500"
              )}
            >
              <div
                className={cn(
                  "size-1.5 rounded-full transition-colors",
                  /(?=.*[a-z])/.test(formData.newPassword)
                    ? "bg-success-500"
                    : "bg-neutral-300"
                )}
              />
              Una letra minúscula
            </li>
            <li
              className={cn(
                "flex items-center gap-2 text-xs transition-colors",
                /(?=.*\d)/.test(formData.newPassword)
                  ? "text-success-600 font-medium"
                  : "text-neutral-500"
              )}
            >
              <div
                className={cn(
                  "size-1.5 rounded-full transition-colors",
                  /(?=.*\d)/.test(formData.newPassword)
                    ? "bg-success-500"
                    : "bg-neutral-300"
                )}
              />
              Un número
            </li>
          </ul>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <Button
          type="submit"
          variant="gradient"
          size="lg"
          className="w-full shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 transition-all"
          disabled={loading}
          loading={loading}
        >
          {loading ? "Restableciendo contraseña..." : "Restablecer contraseña"}
        </Button>

        <div className="text-center">
          <Link
            href="/"
            className="text-sm text-neutral-500 hover:text-primary-600 transition-colors"
          >
            Ir a la página principal
          </Link>
        </div>
      </div>
    </form>
  );

  const renderSuccessStep = () => (
    <div className="space-y-8 text-center animate-in fade-in-0 zoom-in-95 duration-700">
      <div className="relative mx-auto flex size-24 items-center justify-center">
        {/* Pulsing rings */}
        <div className="absolute inset-0 animate-ping-slow rounded-full bg-success-400/20" />
        <div className="absolute inset-2 animate-ping-slow rounded-full bg-success-400/30" style={{ animationDelay: '0.3s' }} />

        {/* Main circle */}
        <div className="relative flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-success-500 to-success-600 shadow-2xl shadow-success-500/40">
          <CheckCircle2 className="size-11 text-white animate-in zoom-in-0 duration-500 delay-300" />
        </div>
      </div>

      <div className="space-y-3 animate-in slide-in-from-bottom-4 duration-500 delay-200">
        <h1 className="bg-gradient-to-r from-success-600 via-success-700 to-success-600 bg-clip-text text-4xl font-bold text-transparent">
          ¡Listo!
        </h1>
        <p className="text-lg font-semibold text-neutral-900">
          Tu contraseña fue actualizada
        </p>
        <p className="mx-auto max-w-sm text-sm leading-relaxed text-neutral-600">
          Ya podés iniciar sesión de forma segura con tu nueva contraseña. Te recomendamos guardarla en un lugar seguro.
        </p>
      </div>

      <div className="space-y-3 pt-2 animate-in slide-in-from-bottom-4 duration-500 delay-300">
        <Link href="/login" className="block">
          <Button
            variant="gradient"
            size="lg"
            className="w-full shadow-lg shadow-success-500/25 hover:shadow-xl hover:shadow-success-500/30 transition-all"
          >
            Iniciar sesión
          </Button>
        </Link>
        <Link
          href="/"
          className="block rounded-lg px-4 py-3 md:py-2.5 text-sm font-medium text-neutral-600 transition-all hover:bg-neutral-50 hover:text-primary-600 min-h-[3rem] md:min-h-0 flex items-center justify-center"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 overflow-y-auto overflow-x-hidden">
      {/* Animated gradient background - fixed position */}
      <div className="fixed inset-0 bg-gradient-to-br from-neutral-50 via-primary-50/30 to-secondary-50/30 transition-all duration-1000 -z-10">
        {/* Animated orbs */}
        <div
          className={cn(
            "absolute -top-40 -right-40 size-80 rounded-full bg-gradient-to-br from-primary-400/20 to-primary-600/20 blur-3xl transition-all duration-1000",
            step === "code" && "translate-x-20 translate-y-20 scale-110",
            step === "password" && "translate-x-40 translate-y-40 scale-125",
            step === "success" && "translate-x-0 translate-y-0 scale-150 from-success-400/30 to-success-600/30"
          )}
        />
        <div
          className={cn(
            "absolute -bottom-40 -left-40 size-96 rounded-full bg-gradient-to-tr from-secondary-400/15 to-secondary-600/15 blur-3xl transition-all duration-1000",
            step === "code" && "-translate-x-20 -translate-y-20 scale-110",
            step === "password" && "-translate-x-40 -translate-y-40 scale-125",
            step === "success" && "translate-x-0 translate-y-0 scale-150 from-success-400/25 to-success-600/25"
          )}
        />

        {/* Floating particles for success */}
        {step === "success" && (
          <>
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute animate-float"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${i * 0.2}s`,
                  animationDuration: `${3 + Math.random() * 2}s`,
                }}
              >
                <Sparkles
                  className="text-primary-400/40"
                  style={{
                    width: `${12 + Math.random() * 16}px`,
                    height: `${12 + Math.random() * 16}px`,
                  }}
                />
              </div>
            ))}
          </>
        )}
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

            {step !== "success" && renderStepIndicator()}

            <div className="relative space-y-6">
              {step === "email" && renderEmailStep()}
              {step === "code" && renderCodeStep()}
              {step === "password" && renderPasswordStep()}
              {step === "success" && renderSuccessStep()}
            </div>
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
        @keyframes float {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(-100vh) rotate(360deg);
            opacity: 0;
          }
        }

        @keyframes shimmer-slow {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
          20%, 40%, 60%, 80% { transform: translateX(4px); }
        }

        @keyframes ping-slow {
          0% {
            transform: scale(1);
            opacity: 0.6;
          }
          50% {
            opacity: 0.3;
          }
          100% {
            transform: scale(1.5);
            opacity: 0;
          }
        }

        @keyframes pulse-subtle {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.95;
            transform: scale(1.02);
          }
        }

        .animate-float {
          animation: float linear infinite;
        }

        .animate-shimmer-slow {
          animation: shimmer-slow 8s linear infinite;
        }

        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }

        .animate-ping-slow {
          animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        }

        .animate-pulse-subtle {
          animation: pulse-subtle 3s ease-in-out infinite;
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

export default RecoverPasswordForm;
