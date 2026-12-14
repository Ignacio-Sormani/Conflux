"use client";

import React, { useState, useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/auth-shell";
import { PasswordRequirements } from "@/components/password-requirements";
import { register } from "@/lib/actions";
import {
  emailSchema,
  firstnameSchema,
  getFieldError,
  lastnameSchema,
  optionalPhoneSchema,
  PASSWORD_MAX_LENGTH,
  passwordSchema,
  TEXT_MAX_LENGTH,
} from "@/lib/validations";
import { AuthHeader } from "@/components/auth/auth-header";
import { FieldError } from "@/components/auth/field-error";
import { PasswordInput } from "@/components/auth/password-input";
import Link from "next/link";
import { CheckCircle2, Mail, Phone, User, UserPlus } from "lucide-react";

type Field = "firstname" | "lastname" | "email" | "phone" | "password" | "passwordrepeat";

const FIELD_SCHEMAS = {
  firstname: firstnameSchema,
  lastname: lastnameSchema,
  email: emailSchema,
  phone: optionalPhoneSchema,
  password: passwordSchema,
};

const RegisterForm = ({ callbackUrl }: { callbackUrl?: string }) => {
  const [state, formAction, isPending] = useActionState(register, null);
  const loginHref = callbackUrl
    ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/login";
  const [password, setPassword] = useState("");
  const [passwordRepeat, setPasswordRepeat] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const findError = (field: Field, value: string, currentPassword = password) => {
    if (field !== "passwordrepeat") return getFieldError(FIELD_SCHEMAS[field], value);
    if (!value) return "Debes confirmar tu contraseña";
    if (value !== currentPassword) return "Las contraseñas no coinciden";
  };

  const validate = (field: Field, value: string) =>
    setErrors((prev) => ({ ...prev, [field]: findError(field, value) }));

  const clearError = (field: Field) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget);
    const value = (field: Field) => String(data.get(field) ?? "");
    const fields: Field[] = ["firstname", "lastname", "email", "phone", "password", "passwordrepeat"];

    const next = Object.fromEntries(
      fields.map((field) => [field, findError(field, value(field), value("password"))])
    );
    setErrors(next);
    if (Object.values(next).some(Boolean)) event.preventDefault();
  };

  const fieldProps = (field: Field) => ({
    id: field,
    name: field,
    inputSize: "lg" as const,
    className: "shadow-sm",
    variant: errors[field] ? ("error" as const) : ("default" as const),
    onBlur: (e: React.FocusEvent<HTMLInputElement>) => validate(field, e.target.value),
  });

  return (
    <AuthShell width="lg">
      <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-6">
        {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
        <AuthHeader icon={UserPlus} title="Crear Cuenta">
          Completá tus datos para registrarte en Conflux
        </AuthHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="firstname" className="text-sm font-semibold text-neutral-700">
                Nombre
              </Label>
              <Input
                {...fieldProps("firstname")}
                type="text"
                placeholder="Tu nombre"
                defaultValue={state?.fields?.firstname}
                maxLength={TEXT_MAX_LENGTH}
                required
                leftIcon={<User />}
                onChange={() => clearError("firstname")}
              />
              <FieldError message={errors.firstname} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastname" className="text-sm font-semibold text-neutral-700">
                Apellido
              </Label>
              <Input
                {...fieldProps("lastname")}
                type="text"
                placeholder="Tu apellido"
                defaultValue={state?.fields?.lastname}
                maxLength={TEXT_MAX_LENGTH}
                required
                leftIcon={<User />}
                onChange={() => clearError("lastname")}
              />
              <FieldError message={errors.lastname} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-semibold text-neutral-700">
              Dirección de email
            </Label>
            <Input
              {...fieldProps("email")}
              type="email"
              placeholder="nombre.apellido@example.com"
              defaultValue={state?.fields?.email}
              maxLength={254}
              required
              leftIcon={<Mail />}
              onChange={() => clearError("email")}
            />
            <FieldError message={errors.email} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-semibold text-neutral-700">
              Teléfono <span className="font-normal text-neutral-500">(opcional)</span>
            </Label>
            <Input
              {...fieldProps("phone")}
              type="tel"
              placeholder="+54 11 1234-5678"
              defaultValue={state?.fields?.phone}
              maxLength={20}
              leftIcon={<Phone />}
              onChange={() => clearError("phone")}
            />
            <FieldError message={errors.phone} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-semibold text-neutral-700">
              Contraseña
            </Label>
            <PasswordInput
              {...fieldProps("password")}
              placeholder="Creá una contraseña segura"
              maxLength={PASSWORD_MAX_LENGTH}
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearError("password");
              }}
            />
            <FieldError message={errors.password} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="passwordrepeat" className="text-sm font-semibold text-neutral-700">
              Confirmar Contraseña
            </Label>
            <PasswordInput
              {...fieldProps("passwordrepeat")}
              placeholder="Repetí tu contraseña"
              maxLength={PASSWORD_MAX_LENGTH}
              required
              value={passwordRepeat}
              onChange={(e) => {
                setPasswordRepeat(e.target.value);
                clearError("passwordrepeat");
              }}
            />
            <FieldError message={errors.passwordrepeat} />
            {!errors.passwordrepeat && passwordRepeat && password === passwordRepeat && (
              <div className="flex items-center gap-1.5 rounded-md bg-success-50 px-3 py-2 text-xs text-success-700 animate-in slide-in-from-top-1">
                <CheckCircle2 className="size-3.5 shrink-0" />
                <span>Las contraseñas coinciden</span>
              </div>
            )}
          </div>

          <PasswordRequirements password={password} iconClassName="text-primary-600" />

          <FieldError message={state?.message} />
        </div>

        <div className="pt-2 space-y-4">
          <Button type="submit" variant="gradient" size="lg" className="w-full" disabled={isPending}>
            Crear Cuenta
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
              ¿Ya tenés una cuenta?{" "}
              <Link
                href={loginHref}
                className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Iniciá sesión aquí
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
    </AuthShell>
  );
};

export default RegisterForm;
