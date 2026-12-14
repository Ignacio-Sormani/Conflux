"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/auth-shell";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthSuccess } from "@/components/auth/auth-success";
import { CODE_LENGTH, CodeInput, emptyCode } from "@/components/auth/code-input";
import { FieldError } from "@/components/auth/field-error";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordRequirements } from "@/components/password-requirements";
import { emailSchema, getFieldError, PASSWORD_MAX_LENGTH, passwordSchema } from "@/lib/validations";
import { requestPasswordReset, resetPassword, verifyResetCode } from "@/lib/actions";
import { cn } from "@/lib/utils";

type Step = "email" | "code" | "password" | "success";
type Field = "email" | "code" | "password" | "passwordRepeat";

const STEPS = [
  { id: "email", label: "Email", icon: Mail },
  { id: "code", label: "Código", icon: ShieldCheck },
  { id: "password", label: "Contraseña", icon: KeyRound },
];

function HomeLink() {
  return (
    <div className="text-center">
      <Link href="/" className="text-sm text-neutral-500 hover:text-primary-600 transition-colors">
        Volver a la página principal
      </Link>
    </div>
  );
}

const RecoverPasswordForm = () => {
  const [step, setStep] = useState<Step>("email");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState(emptyCode);
  const [password, setPassword] = useState("");
  const [passwordRepeat, setPasswordRepeat] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const findError = (field: Field) => {
    if (field === "email") return getFieldError(emailSchema, email);
    if (field === "code") {
      return code.join("").length === CODE_LENGTH ? undefined : "El código debe tener 6 dígitos";
    }
    if (field === "password") return getFieldError(passwordSchema, password);
    if (!passwordRepeat) return "Debes confirmar tu contraseña";
    if (passwordRepeat !== password) return "Las contraseñas no coinciden";
  };

  // Validates the fields of a step, shows their errors and tells whether all passed.
  const validate = (...fields: Field[]) => {
    const next = Object.fromEntries(fields.map((field) => [field, findError(field)]));
    setErrors((prev) => ({ ...prev, ...next }));
    return !Object.values(next).some(Boolean);
  };

  const clearError = (field: Field) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // Runs an action and moves to the next step, or shows its message on the given field.
  const submitStep = async (
    run: () => Promise<{ success: boolean; message?: string }>,
    errorField: Field,
    nextStep: Step
  ) => {
    setLoading(true);
    const result = await run();
    setLoading(false);
    if (!result.success) {
      setErrors({ [errorField]: result.message });
      return;
    }
    setErrors({});
    setStep(nextStep);
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate("email")) return;
    submitStep(() => requestPasswordReset(email), "email", "code");
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate("code")) return;
    submitStep(() => verifyResetCode(code.join("")), "code", "password");
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate("password", "passwordRepeat")) return;

    const data = new FormData();
    data.set("email", email);
    data.set("code", code.join(""));
    data.set("password", password);
    submitStep(() => resetPassword(data), "password", "success");
  };

  const backToEmail = () => {
    setErrors({});
    setStep("email");
  };

  const stepIndex = STEPS.findIndex((s) => s.id === step);

  const stepIndicator = (
    <div className="mb-10 flex items-center justify-between px-2">
      {STEPS.map((s, index) => {
        const isActive = index === stepIndex;
        const isCompleted = index < stepIndex;
        const Icon = s.icon;

        return (
          <React.Fragment key={s.id}>
            <div className="flex flex-col items-center gap-2 flex-1">
              <div
                className={cn(
                  "flex size-11 items-center justify-center rounded-full transition-all duration-500",
                  isActive && "bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-500/40 scale-110",
                  isCompleted && "bg-gradient-to-br from-success-500 to-success-600 shadow-md shadow-success-500/30",
                  !isActive && !isCompleted && "bg-neutral-200"
                )}
              >
                <Icon className={cn("size-5", isActive || isCompleted ? "text-white" : "text-neutral-400")} />
              </div>
              <span
                className={cn(
                  "text-[10px] font-semibold text-center",
                  isActive && "text-primary-600",
                  isCompleted && "text-success-600",
                  !isActive && !isCompleted && "text-neutral-400"
                )}
              >
                {s.label}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div className="flex-1 px-2 pb-6">
                <div
                  className={cn(
                    "h-1 rounded-full transition-all duration-500",
                    isCompleted ? "bg-gradient-to-r from-success-500 to-success-600" : "bg-neutral-200"
                  )}
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );

  const emailStep = (
    <form onSubmit={handleEmailSubmit} noValidate className="space-y-6 animate-in fade-in-0 slide-in-from-right-4 duration-500">
      <AuthHeader icon={Mail} title="Recuperar Contraseña">
        Ingresá tu email y te enviaremos un código de verificación para restablecer tu acceso
      </AuthHeader>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-semibold text-neutral-700">
          Dirección de email
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="nombre.apellido@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearError("email");
          }}
          onBlur={() => validate("email")}
          variant={errors.email ? "error" : "default"}
          leftIcon={<Mail />}
          disabled={loading}
          inputSize="lg"
          className="shadow-sm"
        />
        <FieldError message={errors.email} />
      </div>

      <div className="pt-2 space-y-3">
        <Button type="submit" variant="gradient" size="lg" className="w-full" disabled={loading} loading={loading}>
          {loading ? "Enviando código..." : "Enviar código de verificación"}
        </Button>
        <Button asChild variant="ghost" size="lg" className="w-full group">
          <Link href="/login">
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            Volver al inicio de sesión
          </Link>
        </Button>
        <HomeLink />
      </div>
    </form>
  );

  const codeStep = (
    <form onSubmit={handleCodeSubmit} noValidate className="space-y-6 animate-in fade-in-0 slide-in-from-right-4 duration-500">
      <AuthHeader icon={ShieldCheck} title="Verificar Código">
        Ingresá el código de 6 dígitos que enviamos a{" "}
        <span className="block mt-1 font-semibold text-primary-600">{email}</span>
      </AuthHeader>

      <div className="space-y-4">
        <Label className="block text-center text-sm font-semibold text-neutral-700">
          Código de verificación
        </Label>
        <CodeInput
          value={code}
          onChange={(digits) => {
            setCode(digits);
            clearError("code");
          }}
          invalid={!!errors.code}
          disabled={loading}
        />
        <FieldError message={errors.code} center />
      </div>

      <div className="space-y-3 pt-2">
        <Button
          type="submit"
          variant="gradient"
          size="lg"
          className="w-full"
          disabled={loading || code.some((digit) => !digit)}
          loading={loading}
        >
          {loading ? "Verificando código..." : "Verificar y continuar"}
        </Button>
        <button
          type="button"
          onClick={backToEmail}
          className="min-h-12 w-full rounded-lg bg-neutral-50 px-4 text-sm font-medium text-neutral-700 transition-all hover:bg-neutral-100 disabled:opacity-50"
          disabled={loading}
        >
          ¿No recibiste el código? <span className="text-primary-600 font-semibold">Reenviar</span>
        </button>
        <button
          type="button"
          onClick={backToEmail}
          className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 text-sm text-neutral-600 transition-colors hover:text-primary-600"
          disabled={loading}
        >
          <ArrowLeft className="size-4" />
          Cambiar email
        </button>
        <HomeLink />
      </div>
    </form>
  );

  const passwordStep = (
    <form onSubmit={handlePasswordSubmit} noValidate className="space-y-6 animate-in fade-in-0 slide-in-from-right-4 duration-500">
      <AuthHeader icon={KeyRound} title="Nueva Contraseña">
        Creá una contraseña segura y memorable para proteger tu cuenta
      </AuthHeader>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-semibold text-neutral-700">
            Nueva contraseña
          </Label>
          <PasswordInput
            id="password"
            name="password"
            placeholder="Ingresá tu nueva contraseña"
            maxLength={PASSWORD_MAX_LENGTH}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearError("password");
            }}
            onBlur={() => password && validate("password")}
            variant={errors.password ? "error" : "default"}
            disabled={loading}
          />
          <FieldError message={errors.password} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="passwordRepeat" className="text-sm font-semibold text-neutral-700">
            Confirmar contraseña
          </Label>
          <PasswordInput
            id="passwordRepeat"
            name="passwordRepeat"
            placeholder="Confirmá tu nueva contraseña"
            maxLength={PASSWORD_MAX_LENGTH}
            value={passwordRepeat}
            onChange={(e) => {
              setPasswordRepeat(e.target.value);
              clearError("passwordRepeat");
            }}
            onBlur={() => passwordRepeat && validate("passwordRepeat")}
            variant={errors.passwordRepeat ? "error" : "default"}
            disabled={loading}
          />
          <FieldError message={errors.passwordRepeat} />
          {!errors.passwordRepeat && passwordRepeat && password === passwordRepeat && (
            <div className="flex items-center gap-1.5 rounded-md bg-success-50 px-3 py-2 text-xs text-success-700 animate-in slide-in-from-top-1">
              <CheckCircle2 className="size-3.5 shrink-0" />
              <span>Las contraseñas coinciden</span>
            </div>
          )}
        </div>

        <PasswordRequirements password={password} iconClassName="text-primary-600" />
      </div>

      <div className="space-y-3 pt-2">
        <Button type="submit" variant="gradient" size="lg" className="w-full" disabled={loading} loading={loading}>
          {loading ? "Restableciendo contraseña..." : "Restablecer contraseña"}
        </Button>
        <HomeLink />
      </div>
    </form>
  );

  return (
    <AuthShell>
      {step === "success" ? (
        <AuthSuccess
          subtitle="Tu contraseña fue actualizada"
          text="Ya podés iniciar sesión con tu nueva contraseña."
        />
      ) : (
        <>
          {stepIndicator}
          {step === "email" && emailStep}
          {step === "code" && codeStep}
          {step === "password" && passwordStep}
        </>
      )}
    </AuthShell>
  );
};

export default RecoverPasswordForm;
