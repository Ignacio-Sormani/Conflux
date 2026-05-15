"use client";

import React, { useState } from "react";
import { useFormState } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/logo";
import { register } from "@/lib/actions";
import Link from "next/link";
import {
  Mail,
  KeyRound,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  User,
  Phone,
  ShieldCheck,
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

const RegisterForm = () => {
  const [state, formAction] = useFormState(register, null);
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
  //! Add redirection

  const validateFirstname = (firstname: string): boolean => {
    if (!firstname) {
      setErrors((prev) => ({ ...prev, firstname: "El nombre es requerido" }));
      return false;
    }
    if (firstname.length < 2) {
      setErrors((prev) => ({
        ...prev,
        firstname: "El nombre debe tener al menos 2 caracteres",
      }));
      return false;
    }
    setErrors((prev) => ({ ...prev, firstname: undefined }));
    return true;
  };

  const validateLastname = (lastname: string): boolean => {
    if (!lastname) {
      setErrors((prev) => ({ ...prev, lastname: "El apellido es requerido" }));
      return false;
    }
    if (lastname.length < 2) {
      setErrors((prev) => ({
        ...prev,
        lastname: "El apellido debe tener al menos 2 caracteres",
      }));
      return false;
    }
    setErrors((prev) => ({ ...prev, lastname: undefined }));
    return true;
  };

  const validateEmail = (email: string): boolean => {
    if (!email) {
      setErrors((prev) => ({ ...prev, email: "El email es requerido" }));
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrors((prev) => ({ ...prev, email: "Email inválido" }));
      return false;
    }
    setErrors((prev) => ({ ...prev, email: undefined }));
    return true;
  };

  const validatePhone = (phone: string): boolean => {
    if (!phone) {
      setErrors((prev) => ({ ...prev, phone: "El teléfono es requerido" }));
      return false;
    }

    // Remove spaces, dashes, parentheses, and + for validation
    const cleanPhone = phone.replace(/[\s\-()+ ]/g, "");

    // Check if it contains only numbers
    if (!/^\d+$/.test(cleanPhone)) {
      setErrors((prev) => ({
        ...prev,
        phone: "El teléfono solo puede contener números",
      }));
      return false;
    }

    // Argentina phone validation
    // Format: +54 [area code 2-4 digits] [number 6-8 digits]
    // Examples: +54 11 1234-5678, 54 11 12345678, 011 12345678, 11 12345678

    let phoneToValidate = cleanPhone;

    // Remove country code if present (54)
    if (phoneToValidate.startsWith("54")) {
      phoneToValidate = phoneToValidate.substring(2);
    }

    // Remove leading 0 if present (from area code like 011)
    if (phoneToValidate.startsWith("0")) {
      phoneToValidate = phoneToValidate.substring(1);
    }

    // Should have between 10-12 digits (area code + number)
    if (phoneToValidate.length < 10 || phoneToValidate.length > 12) {
      setErrors((prev) => ({
        ...prev,
        phone: "Formato inválido. Ej: +54 11 1234-5678 o 11 12345678",
      }));
      return false;
    }

    // Validate area code (should be 2-4 digits)
    const areaCode = phoneToValidate.substring(0, 2);
    const commonAreaCodes = ["11", "23", "26", "29", "34", "35", "37", "38", "22", "24", "25", "27", "28", "33", "36", "34"];

    // Area code should start with valid numbers
    if (!/^[1-9]/.test(areaCode)) {
      setErrors((prev) => ({
        ...prev,
        phone: "Código de área inválido",
      }));
      return false;
    }

    setErrors((prev) => ({ ...prev, phone: undefined }));
    return true;
  };

  const validatePassword = (password: string): boolean => {
    if (!password) {
      setErrors((prev) => ({ ...prev, password: "La contraseña es requerida" }));
      return false;
    }
    if (password.length < 8) {
      setErrors((prev) => ({
        ...prev,
        password: "La contraseña debe tener al menos 8 caracteres",
      }));
      return false;
    }
    if (!/(?=.*[a-z])/.test(password)) {
      setErrors((prev) => ({
        ...prev,
        password: "Debe incluir al menos una letra minúscula",
      }));
      return false;
    }
    if (!/(?=.*[A-Z])/.test(password)) {
      setErrors((prev) => ({
        ...prev,
        password: "Debe incluir al menos una letra mayúscula",
      }));
      return false;
    }
    if (!/(?=.*\d)/.test(password)) {
      setErrors((prev) => ({
        ...prev,
        password: "Debe incluir al menos un número",
      }));
      return false;
    }
    setErrors((prev) => ({ ...prev, password: undefined }));
    return true;
  };

  const validatePasswordRepeat = (passwordrepeat: string): boolean => {
    if (!passwordrepeat) {
      setErrors((prev) => ({
        ...prev,
        passwordrepeat: "Debes confirmar tu contraseña",
      }));
      return false;
    }
    if (formData.password !== passwordrepeat) {
      setErrors((prev) => ({
        ...prev,
        passwordrepeat: "Las contraseñas no coinciden",
      }));
      return false;
    }
    setErrors((prev) => ({ ...prev, passwordrepeat: undefined }));
    return true;
  };

  return (
    <div className="fixed inset-0 overflow-y-auto overflow-x-hidden">
      {/* Animated gradient background - fixed position */}
      <div className="fixed inset-0 bg-gradient-to-br from-neutral-50 via-secondary-50/30 to-primary-50/30 transition-all duration-1000 -z-10">
        {/* Animated orbs */}
        <div
          className="absolute -top-40 -right-40 size-80 rounded-full bg-gradient-to-br from-secondary-400/20 to-secondary-600/20 blur-3xl animate-pulse-slow"
        />
        <div
          className="absolute -bottom-40 -left-40 size-96 rounded-full bg-gradient-to-tr from-primary-400/15 to-primary-600/15 blur-3xl animate-pulse-slow"
          style={{ animationDelay: "1s" }}
        />
      </div>

      {/* Main content container */}
      <div className="relative flex min-h-screen items-center justify-center p-4 py-24">
        {/* Logo - floating top */}
        <div className="absolute left-1/2 top-8 -translate-x-1/2 animate-in fade-in-0 slide-in-from-top-4 duration-700 z-0">
          <Logo variant="primary" size={140} />
        </div>

        {/* Main card with glassmorphism */}
        <div className="w-full max-w-lg animate-in fade-in-0 zoom-in-95 duration-700 slide-in-from-bottom-8 my-auto relative z-10">
          <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/80 p-8 shadow-2xl backdrop-blur-xl">
            {/* Decorative gradient bar */}
            <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-secondary-500 via-primary-500 to-secondary-500 bg-[length:200%_100%] animate-shimmer-slow" />

            {/* User icon decoration */}
            <div className="absolute -right-8 -top-8 rotate-12 opacity-5">
              <UserPlus className="size-32 text-secondary-600" />
            </div>

            <form action={formAction} className="space-y-6 animate-in fade-in-0 slide-in-from-right-4 duration-500">
              <div className="space-y-3 text-center">
                <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-secondary-500 to-secondary-600 shadow-lg shadow-secondary-500/30">
                  <UserPlus className="size-8 text-white" />
                </div>
                <h1 className="bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 bg-clip-text text-3xl font-bold text-transparent">
                  Crear Cuenta
                </h1>
                <p className="text-sm leading-relaxed text-neutral-600">
                  Completá tus datos para registrarte en Conflux
                </p>
              </div>

              <div className="space-y-4">
                {/* Nombre y Apellido */}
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
                      onChange={(e) => {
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
                      onChange={(e) => {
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

                {/* Email */}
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
                    onChange={(e) => {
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

                {/* Teléfono */}
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-semibold text-neutral-700">
                    Teléfono
                  </Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="+54 11 1234-5678"
                    maxLength={20}
                    required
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
                    onChange={(e) => {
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

                {/* Contraseña */}
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-semibold text-neutral-700">
                    Contraseña
                  </Label>
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Creá una contraseña segura"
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

                {/* Confirmar Contraseña */}
                <div className="space-y-2">
                  <Label htmlFor="passwordrepeat" className="text-sm font-semibold text-neutral-700">
                    Confirmar Contraseña
                  </Label>
                  <Input
                    id="passwordrepeat"
                    name="passwordrepeat"
                    type={showPasswordRepeat ? "text" : "password"}
                    placeholder="Repetí tu contraseña"
                    maxLength={128}
                    required
                    leftIcon={<KeyRound />}
                    rightIcon={
                      <button
                        type="button"
                        onClick={() => setShowPasswordRepeat(!showPasswordRepeat)}
                        className="text-neutral-500 hover:text-neutral-700 transition-colors focus:outline-none -m-2 p-2"
                        tabIndex={-1}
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

                {/* Password requirements */}
                <div className="rounded-xl border border-neutral-200 bg-gradient-to-br from-neutral-50 to-white p-4 shadow-sm">
                  <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-neutral-700">
                    <ShieldCheck className="size-4 text-secondary-600" />
                    Requisitos de seguridad
                  </p>
                  <ul className="space-y-1.5">
                    <li
                      className={cn(
                        "flex items-center gap-2 text-xs transition-colors",
                        formData.password.length >= 8
                          ? "text-success-600 font-medium"
                          : "text-neutral-500"
                      )}
                    >
                      <div
                        className={cn(
                          "size-1.5 rounded-full transition-colors",
                          formData.password.length >= 8 ? "bg-success-500" : "bg-neutral-300"
                        )}
                      />
                      Al menos 8 caracteres
                    </li>
                    <li
                      className={cn(
                        "flex items-center gap-2 text-xs transition-colors",
                        /(?=.*[A-Z])/.test(formData.password)
                          ? "text-success-600 font-medium"
                          : "text-neutral-500"
                      )}
                    >
                      <div
                        className={cn(
                          "size-1.5 rounded-full transition-colors",
                          /(?=.*[A-Z])/.test(formData.password)
                            ? "bg-success-500"
                            : "bg-neutral-300"
                        )}
                      />
                      Una letra mayúscula
                    </li>
                    <li
                      className={cn(
                        "flex items-center gap-2 text-xs transition-colors",
                        /(?=.*[a-z])/.test(formData.password)
                          ? "text-success-600 font-medium"
                          : "text-neutral-500"
                      )}
                    >
                      <div
                        className={cn(
                          "size-1.5 rounded-full transition-colors",
                          /(?=.*[a-z])/.test(formData.password)
                            ? "bg-success-500"
                            : "bg-neutral-300"
                        )}
                      />
                      Una letra minúscula
                    </li>
                    <li
                      className={cn(
                        "flex items-center gap-2 text-xs transition-colors",
                        /(?=.*\d)/.test(formData.password)
                          ? "text-success-600 font-medium"
                          : "text-neutral-500"
                      )}
                    >
                      <div
                        className={cn(
                          "size-1.5 rounded-full transition-colors",
                          /(?=.*\d)/.test(formData.password)
                            ? "bg-success-500"
                            : "bg-neutral-300"
                        )}
                      />
                      Un número
                    </li>
                  </ul>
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
                  className="w-full shadow-lg shadow-secondary-500/25 hover:shadow-xl hover:shadow-secondary-500/30 transition-all"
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
                      href="/login"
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
          </div>

          {/* Terms footer */}
          <div className="mt-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-700 delay-200">
            <p className="text-center text-xs text-neutral-600/80">
              Al registrarte, aceptas nuestros{" "}
              <Link href="#" className="font-medium text-secondary-600 hover:text-secondary-700 transition-colors">
                Términos de Servicio
              </Link>{" "}
              y{" "}
              <Link href="#" className="font-medium text-secondary-600 hover:text-secondary-700 transition-colors">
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
          0%,
          100% {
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

export default RegisterForm;
