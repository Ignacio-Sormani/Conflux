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
} from "@/lib/validations";
import Link from "next/link";
import {
  Mail,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  User,
  Phone,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ValidationErrors {
  firstname?: string;
  lastname?: string;
  email?: string;
  phone?: string;
  password?: string;
  passwordrepeat?: string;
}

interface TouchedFields {
  firstname: boolean;
  lastname: boolean;
  email: boolean;
  phone: boolean;
  password: boolean;
  passwordrepeat: boolean;
}

const RegisterForm = ({ callbackUrl }: { callbackUrl?: string }) => {
  const [state, formAction, isPending] = useActionState(register, null);
  const loginHref = callbackUrl
    ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/login";
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordRepeat, setShowPasswordRepeat] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({
    firstname: false,
    lastname: false,
    email: false,
    phone: false,
    password: false,
    passwordrepeat: false,
  });
  const [formData, setFormData] = useState({
    password: "",
    passwordrepeat: "",
  });
  const [prevState, setPrevState] = useState(state);
  //! Add redirection

  // The form action empties the password fields, so the copy kept for the
  // requirements list and the match check is emptied too.
  if (state !== prevState) {
    setPrevState(state);
    setFormData({ password: "", passwordrepeat: "" });
    setTouched((prev) => ({ ...prev, password: false, passwordrepeat: false }));
    setErrors((prev) => ({ ...prev, password: undefined, passwordrepeat: undefined }));
  }

  const setFieldError = (field: keyof ValidationErrors, message: string | undefined): boolean => {
    setErrors((prev) => ({ ...prev, [field]: message }));
    return !message;
  };

  const validateFirstname = (firstname: string) =>
    setFieldError("firstname", getFieldError(firstnameSchema, firstname));

  const validateLastname = (lastname: string) =>
    setFieldError("lastname", getFieldError(lastnameSchema, lastname));

  const validateEmail = (email: string) =>
    setFieldError("email", getFieldError(emailSchema, email));

  const validatePhone = (phone: string) =>
    setFieldError("phone", getFieldError(optionalPhoneSchema, phone));

  const validatePassword = (password: string) =>
    setFieldError("password", getFieldError(passwordSchema, password));

  const validatePasswordRepeat = (passwordrepeat: string, password = formData.password) => {
    if (!passwordrepeat) return setFieldError("passwordrepeat", "Debes confirmar tu contraseña");
    if (password !== passwordrepeat) {
      return setFieldError("passwordrepeat", "Las contraseñas no coinciden");
    }
    return setFieldError("passwordrepeat", undefined);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "");
    const results = [
      validateFirstname(value("firstname")),
      validateLastname(value("lastname")),
      validateEmail(value("email")),
      validatePhone(value("phone")),
      validatePassword(value("password")),
      validatePasswordRepeat(value("passwordrepeat"), value("password")),
    ];

    if (results.includes(false)) {
      event.preventDefault();
      setTouched({
        firstname: true,
        lastname: true,
        email: true,
        phone: true,
        password: true,
        passwordrepeat: true,
      });
    }
  };

  return (
    <AuthShell width="lg">
            <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="space-y-2 text-center">
                <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">
                  Crear cuenta
                </h1>
                <p className="text-sm leading-relaxed text-neutral-600">
                  Completá tus datos para registrarte en Conflux
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="firstname" className="text-sm font-semibold text-neutral-700">
                      Nombre
                    </Label>
                    <Input
                      id="firstname"
                      name="firstname"
                      type="text"
                      placeholder="Tu nombre"
                      defaultValue={state?.fields?.firstname}
                      maxLength={100}
                      required
                      leftIcon={<User />}
                      inputSize="lg"
                      className="shadow-sm"
                      variant={
                        errors.firstname
                          ? "error"
                          : touched.firstname && !errors.firstname
                          ? "success"
                          : "default"
                      }
                      onBlur={(e) => {
                        setTouched((prev) => ({ ...prev, firstname: true }));
                        validateFirstname(e.target.value);
                      }}
                      onChange={() => {
                        if (errors.firstname) {
                          setErrors((prev) => ({ ...prev, firstname: undefined }));
                        }
                      }}
                    />
                    {errors.firstname && (
                      <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
                        <AlertCircle className="size-3.5 shrink-0" />
                        <span>{errors.firstname}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lastname" className="text-sm font-semibold text-neutral-700">
                      Apellido
                    </Label>
                    <Input
                      id="lastname"
                      name="lastname"
                      type="text"
                      placeholder="Tu apellido"
                      defaultValue={state?.fields?.lastname}
                      maxLength={100}
                      required
                      leftIcon={<User />}
                      inputSize="lg"
                      className="shadow-sm"
                      variant={
                        errors.lastname
                          ? "error"
                          : touched.lastname && !errors.lastname
                          ? "success"
                          : "default"
                      }
                      onBlur={(e) => {
                        setTouched((prev) => ({ ...prev, lastname: true }));
                        validateLastname(e.target.value);
                      }}
                      onChange={() => {
                        if (errors.lastname) {
                          setErrors((prev) => ({ ...prev, lastname: undefined }));
                        }
                      }}
                    />
                    {errors.lastname && (
                      <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
                        <AlertCircle className="size-3.5 shrink-0" />
                        <span>{errors.lastname}</span>
                      </div>
                    )}
                  </div>
                </div>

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
                    className="shadow-sm"
                    variant={
                      errors.email
                        ? "error"
                        : touched.email && !errors.email
                        ? "success"
                        : "default"
                    }
                    onBlur={(e) => {
                      setTouched((prev) => ({ ...prev, email: true }));
                      validateEmail(e.target.value);
                    }}
                    onChange={() => {
                      if (errors.email) {
                        setErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                  />
                  {errors.email && (
                    <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
                      <AlertCircle className="size-3.5 shrink-0" />
                      <span>{errors.email}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-semibold text-neutral-700">
                    Teléfono <span className="font-normal text-neutral-500">(opcional)</span>
                  </Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="+54 11 1234-5678"
                    defaultValue={state?.fields?.phone}
                    maxLength={20}
                    leftIcon={<Phone />}
                    inputSize="lg"
                    className="shadow-sm"
                    variant={
                      errors.phone
                        ? "error"
                        : touched.phone && !errors.phone
                        ? "success"
                        : "default"
                    }
                    onBlur={(e) => {
                      setTouched((prev) => ({ ...prev, phone: true }));
                      validatePhone(e.target.value);
                    }}
                    onChange={() => {
                      if (errors.phone) {
                        setErrors((prev) => ({ ...prev, phone: undefined }));
                      }
                    }}
                  />
                  {errors.phone && (
                    <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
                      <AlertCircle className="size-3.5 shrink-0" />
                      <span>{errors.phone}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-semibold text-neutral-700">
                    Contraseña
                  </Label>
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Creá una contraseña segura"
                    maxLength={PASSWORD_MAX_LENGTH}
                    required
                    leftIcon={<KeyRound />}
                    rightIcon={
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-neutral-500 hover:text-neutral-700 transition-colors focus:outline-none -m-2 p-2"
                        aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                      >
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    }
                    inputSize="lg"
                    className="shadow-sm"
                    variant={
                      errors.password
                        ? "error"
                        : touched.password && !errors.password
                        ? "success"
                        : "default"
                    }
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, password: e.target.value }));
                      if (errors.password) {
                        setErrors((prev) => ({ ...prev, password: undefined }));
                      }
                    }}
                    onBlur={(e) => {
                      setTouched((prev) => ({ ...prev, password: true }));
                      validatePassword(e.target.value);
                    }}
                  />
                  {errors.password && (
                    <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
                      <AlertCircle className="size-3.5 shrink-0" />
                      <span>{errors.password}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="passwordrepeat" className="text-sm font-semibold text-neutral-700">
                    Confirmar Contraseña
                  </Label>
                  <Input
                    id="passwordrepeat"
                    name="passwordrepeat"
                    type={showPasswordRepeat ? "text" : "password"}
                    placeholder="Repetí tu contraseña"
                    maxLength={PASSWORD_MAX_LENGTH}
                    required
                    leftIcon={<KeyRound />}
                    rightIcon={
                      <button
                        type="button"
                        onClick={() => setShowPasswordRepeat(!showPasswordRepeat)}
                        className="text-neutral-500 hover:text-neutral-700 transition-colors focus:outline-none -m-2 p-2"
                        aria-label={showPasswordRepeat ? "Ocultar contraseña" : "Mostrar contraseña"}
                      >
                        {showPasswordRepeat ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    }
                    inputSize="lg"
                    className="shadow-sm"
                    variant={
                      errors.passwordrepeat
                        ? "error"
                        : touched.passwordrepeat && !errors.passwordrepeat
                        ? "success"
                        : "default"
                    }
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, passwordrepeat: e.target.value }));
                      if (errors.passwordrepeat) {
                        setErrors((prev) => ({ ...prev, passwordrepeat: undefined }));
                      }
                    }}
                    onBlur={(e) => {
                      setTouched((prev) => ({ ...prev, passwordrepeat: true }));
                      validatePasswordRepeat(e.target.value);
                    }}
                  />
                  {errors.passwordrepeat && (
                    <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
                      <AlertCircle className="size-3.5 shrink-0" />
                      <span>{errors.passwordrepeat}</span>
                    </div>
                  )}
                  {!errors.passwordrepeat &&
                    touched.passwordrepeat &&
                    formData.password === formData.passwordrepeat &&
                    formData.passwordrepeat && (
                      <div className="flex items-center gap-1.5 rounded-md bg-success-50 px-3 py-2 text-xs text-success-700 animate-in slide-in-from-top-1">
                        <CheckCircle2 className="size-3.5 shrink-0" />
                        <span>Las contraseñas coinciden</span>
                      </div>
                    )}
                </div>

                <PasswordRequirements
                  password={formData.password}
                  iconClassName="text-secondary-600"
                />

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
                  className="w-full shadow-lg shadow-secondary-500/25 hover:shadow-xl hover:shadow-secondary-500/30 transition-all"
                  disabled={isPending}
                >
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
                      className="font-semibold text-secondary-600 hover:text-secondary-700 transition-colors"
                    >
                      Iniciá sesión aquí
                    </Link>
                  </div>
                  <div className="text-center">
                    <Link
                      href="/"
                      className="text-sm text-neutral-500 hover:text-secondary-600 transition-colors"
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
