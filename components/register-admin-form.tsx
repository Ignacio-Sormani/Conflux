"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/logo";
import Link from "next/link";
import {
  Mail,
  KeyRound,
  Building2,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  User,
  Phone,
  ShieldCheck,
  MapPin,
  Briefcase,
  ArrowRight,
  ArrowLeft,
  Crown,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Step = "institution" | "admin" | "success";

interface InstitutionData {
  name: string;
  address: string;
  phone: string;
  email: string;
}

interface AdminData {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  password: string;
  passwordrepeat: string;
}

interface ValidationErrors {
  // Institution
  institutionName?: string;
  institutionAddress?: string;
  institutionPhone?: string;
  institutionEmail?: string;
  // Admin
  firstname?: string;
  lastname?: string;
  email?: string;
  phone?: string;
  password?: string;
  passwordrepeat?: string;
}

const RegisterAdminForm = () => {
  const [step, setStep] = useState<Step>("institution");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordRepeat, setShowPasswordRepeat] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});

  const [institutionData, setInstitutionData] = useState<InstitutionData>({
    name: "",
    address: "",
    phone: "",
    email: "",
  });

  const [adminData, setAdminData] = useState<AdminData>({
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    password: "",
    passwordrepeat: "",
  });

  // Validation functions for institution
  const validateInstitutionName = (name: string): boolean => {
    if (!name) {
      setErrors((prev) => ({ ...prev, institutionName: "El nombre es requerido" }));
      return false;
    }
    if (name.length < 3) {
      setErrors((prev) => ({
        ...prev,
        institutionName: "El nombre debe tener al menos 3 caracteres",
      }));
      return false;
    }
    setErrors((prev) => ({ ...prev, institutionName: undefined }));
    return true;
  };

  const validateInstitutionAddress = (address: string): boolean => {
    if (!address) {
      setErrors((prev) => ({ ...prev, institutionAddress: "La dirección es requerida" }));
      return false;
    }
    if (address.length < 5) {
      setErrors((prev) => ({
        ...prev,
        institutionAddress: "La dirección debe tener al menos 5 caracteres",
      }));
      return false;
    }
    setErrors((prev) => ({ ...prev, institutionAddress: undefined }));
    return true;
  };

  const validateInstitutionPhone = (phone: string): boolean => {
    if (!phone) {
      setErrors((prev) => ({ ...prev, institutionPhone: "El teléfono es requerido" }));
      return false;
    }

    // Remove spaces, dashes, parentheses, and + for validation
    const cleanPhone = phone.replace(/[\s\-()+ ]/g, "");

    // Check if it contains only numbers
    if (!/^\d+$/.test(cleanPhone)) {
      setErrors((prev) => ({
        ...prev,
        institutionPhone: "El teléfono solo puede contener números",
      }));
      return false;
    }

    // Argentina phone validation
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
        institutionPhone: "Formato inválido. Ej: +54 11 1234-5678 o 11 12345678",
      }));
      return false;
    }

    // Validate area code (should start with valid number)
    const areaCode = phoneToValidate.substring(0, 2);
    if (!/^[1-9]/.test(areaCode)) {
      setErrors((prev) => ({
        ...prev,
        institutionPhone: "Código de área inválido",
      }));
      return false;
    }

    setErrors((prev) => ({ ...prev, institutionPhone: undefined }));
    return true;
  };

  const validateInstitutionEmail = (email: string): boolean => {
    if (!email) {
      setErrors((prev) => ({ ...prev, institutionEmail: "El email es requerido" }));
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrors((prev) => ({ ...prev, institutionEmail: "Email inválido" }));
      return false;
    }
    setErrors((prev) => ({ ...prev, institutionEmail: undefined }));
    return true;
  };

  // Validation functions for admin (same as register)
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

    // Validate area code (should start with valid number)
    const areaCode = phoneToValidate.substring(0, 2);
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
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      setErrors((prev) => ({
        ...prev,
        password: "Debe incluir mayúsculas, minúsculas y números",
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
    if (adminData.password !== passwordrepeat) {
      setErrors((prev) => ({
        ...prev,
        passwordrepeat: "Las contraseñas no coinciden",
      }));
      return false;
    }
    setErrors((prev) => ({ ...prev, passwordrepeat: undefined }));
    return true;
  };

  const handleInstitutionNext = () => {
    const isNameValid = validateInstitutionName(institutionData.name);
    const isAddressValid = validateInstitutionAddress(institutionData.address);
    const isPhoneValid = validateInstitutionPhone(institutionData.phone);
    const isEmailValid = validateInstitutionEmail(institutionData.email);

    if (isNameValid && isAddressValid && isPhoneValid && isEmailValid) {
      setStep("admin");
    }
  };

  const handleAdminSubmit = async () => {
    const isFirstnameValid = validateFirstname(adminData.firstname);
    const isLastnameValid = validateLastname(adminData.lastname);
    const isEmailValid = validateEmail(adminData.email);
    const isPhoneValid = validatePhone(adminData.phone);
    const isPasswordValid = validatePassword(adminData.password);
    const isPasswordRepeatValid = validatePasswordRepeat(adminData.passwordrepeat);

    if (
      !isFirstnameValid ||
      !isLastnameValid ||
      !isEmailValid ||
      !isPhoneValid ||
      !isPasswordValid ||
      !isPasswordRepeatValid
    ) {
      return;
    }

    setLoading(true);
    setErrors({});

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));

    //! Implement actual API call to create institution and admin
    // const response = await fetch('/api/admin/register', {
    //   method: 'POST',
    //   body: JSON.stringify({ institution: institutionData, admin: adminData })
    // });

    setLoading(false);
    setStep("success");
  };

  const renderStepIndicator = () => {
    const steps = [
      { id: "institution", label: "Institución", icon: Building2 },
      { id: "admin", label: "Administrador", icon: Crown },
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
                        "bg-gradient-to-br from-primary-500 to-secondary-600 shadow-lg shadow-primary-500/40 scale-110",
                      isCompleted &&
                        "bg-gradient-to-br from-success-500 to-success-600 shadow-md shadow-success-500/30",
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

  const renderInstitutionStep = () => (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-right-4 duration-500">
      <div className="space-y-3 text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-600 shadow-lg shadow-primary-500/30">
          <Building2 className="size-8 text-white" />
        </div>
        <h1 className="bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 bg-clip-text text-3xl font-bold text-transparent">
          Datos de la Institución
        </h1>
        <p className="text-sm leading-relaxed text-neutral-600">
          Ingresá la información de tu organización para comenzar
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="institutionName" className="text-sm font-semibold text-neutral-700">
            Nombre de la Institución
          </Label>
          <Input
            id="institutionName"
            type="text"
            placeholder="Ej: Universidad Nacional de..."
            value={institutionData.name}
            onChange={(e) => {
              setInstitutionData((prev) => ({ ...prev, name: e.target.value }));
              if (errors.institutionName) {
                setErrors((prev) => ({ ...prev, institutionName: undefined }));
              }
            }}
            onBlur={() => validateInstitutionName(institutionData.name)}
            variant={errors.institutionName ? "error" : "default"}
            leftIcon={<Building2 />}
            inputSize="lg"
            className="shadow-sm"
          />
          {errors.institutionName && (
            <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
              <AlertCircle className="size-3.5 shrink-0" />
              <span>{errors.institutionName}</span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="institutionAddress" className="text-sm font-semibold text-neutral-700">
            Dirección
          </Label>
          <Input
            id="institutionAddress"
            type="text"
            placeholder="Av. Ejemplo 1234, Ciudad"
            value={institutionData.address}
            onChange={(e) => {
              setInstitutionData((prev) => ({ ...prev, address: e.target.value }));
              if (errors.institutionAddress) {
                setErrors((prev) => ({ ...prev, institutionAddress: undefined }));
              }
            }}
            onBlur={() => validateInstitutionAddress(institutionData.address)}
            variant={errors.institutionAddress ? "error" : "default"}
            leftIcon={<MapPin />}
            inputSize="lg"
            className="shadow-sm"
          />
          {errors.institutionAddress && (
            <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
              <AlertCircle className="size-3.5 shrink-0" />
              <span>{errors.institutionAddress}</span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="institutionPhone" className="text-sm font-semibold text-neutral-700">
            Teléfono
          </Label>
          <Input
            id="institutionPhone"
            type="tel"
            placeholder="+54 11 1234-5678"
            value={institutionData.phone}
            onChange={(e) => {
              setInstitutionData((prev) => ({ ...prev, phone: e.target.value }));
              if (errors.institutionPhone) {
                setErrors((prev) => ({ ...prev, institutionPhone: undefined }));
              }
            }}
            onBlur={() => validateInstitutionPhone(institutionData.phone)}
            variant={errors.institutionPhone ? "error" : "default"}
            leftIcon={<Phone />}
            inputSize="lg"
            className="shadow-sm"
          />
          {errors.institutionPhone && (
            <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
              <AlertCircle className="size-3.5 shrink-0" />
              <span>{errors.institutionPhone}</span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="institutionEmail" className="text-sm font-semibold text-neutral-700">
            Email de Contacto
          </Label>
          <Input
            id="institutionEmail"
            type="email"
            placeholder="contacto@institucion.com"
            value={institutionData.email}
            onChange={(e) => {
              setInstitutionData((prev) => ({ ...prev, email: e.target.value }));
              if (errors.institutionEmail) {
                setErrors((prev) => ({ ...prev, institutionEmail: undefined }));
              }
            }}
            onBlur={() => validateInstitutionEmail(institutionData.email)}
            variant={errors.institutionEmail ? "error" : "default"}
            leftIcon={<Mail />}
            inputSize="lg"
            className="shadow-sm"
          />
          {errors.institutionEmail && (
            <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
              <AlertCircle className="size-3.5 shrink-0" />
              <span>{errors.institutionEmail}</span>
            </div>
          )}
        </div>
      </div>

      <div className="pt-2 space-y-3">
        <Button
          type="button"
          onClick={handleInstitutionNext}
          variant="gradient"
          size="lg"
          className="w-full shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 transition-all group"
        >
          Continuar
          <ArrowRight className="size-4 ml-2 transition-transform group-hover:translate-x-1" />
        </Button>

        <div className="space-y-2">
          <Link href="/login" className="block">
            <Button type="button" variant="ghost" size="lg" className="w-full group">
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
    </div>
  );

  const renderAdminStep = () => (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-right-4 duration-500">
      <div className="space-y-3 text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-secondary-500 to-secondary-600 shadow-lg shadow-secondary-500/30">
          <Crown className="size-8 text-white" />
        </div>
        <h1 className="bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 bg-clip-text text-3xl font-bold text-transparent">
          Datos del Administrador
        </h1>
        <p className="text-sm leading-relaxed text-neutral-600">
          Creá tu cuenta como administrador de{" "}
          <span className="font-semibold text-primary-600">{institutionData.name}</span>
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
              type="text"
              placeholder="Tu nombre"
              value={adminData.firstname}
              onChange={(e) => {
                setAdminData((prev) => ({ ...prev, firstname: e.target.value }));
                if (errors.firstname) {
                  setErrors((prev) => ({ ...prev, firstname: undefined }));
                }
              }}
              onBlur={() => validateFirstname(adminData.firstname)}
              variant={errors.firstname ? "error" : "default"}
              leftIcon={<User />}
              inputSize="lg"
              className="shadow-sm"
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
              type="text"
              placeholder="Tu apellido"
              value={adminData.lastname}
              onChange={(e) => {
                setAdminData((prev) => ({ ...prev, lastname: e.target.value }));
                if (errors.lastname) {
                  setErrors((prev) => ({ ...prev, lastname: undefined }));
                }
              }}
              onBlur={() => validateLastname(adminData.lastname)}
              variant={errors.lastname ? "error" : "default"}
              leftIcon={<User />}
              inputSize="lg"
              className="shadow-sm"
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
            type="email"
            placeholder="tu.email@example.com"
            value={adminData.email}
            onChange={(e) => {
              setAdminData((prev) => ({ ...prev, email: e.target.value }));
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            onBlur={() => validateEmail(adminData.email)}
            variant={errors.email ? "error" : "default"}
            leftIcon={<Mail />}
            inputSize="lg"
            className="shadow-sm"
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
            Teléfono Personal
          </Label>
          <Input
            id="phone"
            type="tel"
            placeholder="+54 11 1234-5678"
            value={adminData.phone}
            onChange={(e) => {
              setAdminData((prev) => ({ ...prev, phone: e.target.value }));
              if (errors.phone) {
                setErrors((prev) => ({ ...prev, phone: undefined }));
              }
            }}
            onBlur={() => validatePhone(adminData.phone)}
            variant={errors.phone ? "error" : "default"}
            leftIcon={<Phone />}
            inputSize="lg"
            className="shadow-sm"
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
            type={showPassword ? "text" : "password"}
            placeholder="Creá una contraseña segura"
            value={adminData.password}
            onChange={(e) => {
              setAdminData((prev) => ({ ...prev, password: e.target.value }));
              if (errors.password) {
                setErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            onBlur={() => validatePassword(adminData.password)}
            variant={errors.password ? "error" : "default"}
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
            type={showPasswordRepeat ? "text" : "password"}
            placeholder="Repetí tu contraseña"
            value={adminData.passwordrepeat}
            onChange={(e) => {
              setAdminData((prev) => ({ ...prev, passwordrepeat: e.target.value }));
              if (errors.passwordrepeat) {
                setErrors((prev) => ({ ...prev, passwordrepeat: undefined }));
              }
            }}
            onBlur={() => validatePasswordRepeat(adminData.passwordrepeat)}
            variant={errors.passwordrepeat ? "error" : "default"}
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
          />
          {errors.passwordrepeat && (
            <div className="flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1">
              <AlertCircle className="size-3.5 shrink-0" />
              <span>{errors.passwordrepeat}</span>
            </div>
          )}
          {!errors.passwordrepeat &&
            adminData.passwordrepeat &&
            adminData.password === adminData.passwordrepeat && (
              <div className="flex items-center gap-1.5 rounded-md bg-success-50 px-3 py-2 text-xs text-success-700 animate-in slide-in-from-top-1">
                <CheckCircle2 className="size-3.5 shrink-0" />
                <span>Las contraseñas coinciden</span>
              </div>
            )}
        </div>

        <div className="rounded-xl border border-neutral-200 bg-gradient-to-br from-neutral-50 to-white p-4 shadow-sm">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-neutral-700">
            <ShieldCheck className="size-4 text-secondary-600" />
            Requisitos de seguridad
          </p>
          <ul className="space-y-1.5">
            <li
              className={cn(
                "flex items-center gap-2 text-xs transition-colors",
                adminData.password.length >= 8
                  ? "text-success-600 font-medium"
                  : "text-neutral-500"
              )}
            >
              <div
                className={cn(
                  "size-1.5 rounded-full transition-colors",
                  adminData.password.length >= 8 ? "bg-success-500" : "bg-neutral-300"
                )}
              />
              Al menos 8 caracteres
            </li>
            <li
              className={cn(
                "flex items-center gap-2 text-xs transition-colors",
                /(?=.*[A-Z])/.test(adminData.password)
                  ? "text-success-600 font-medium"
                  : "text-neutral-500"
              )}
            >
              <div
                className={cn(
                  "size-1.5 rounded-full transition-colors",
                  /(?=.*[A-Z])/.test(adminData.password)
                    ? "bg-success-500"
                    : "bg-neutral-300"
                )}
              />
              Una letra mayúscula
            </li>
            <li
              className={cn(
                "flex items-center gap-2 text-xs transition-colors",
                /(?=.*[a-z])/.test(adminData.password)
                  ? "text-success-600 font-medium"
                  : "text-neutral-500"
              )}
            >
              <div
                className={cn(
                  "size-1.5 rounded-full transition-colors",
                  /(?=.*[a-z])/.test(adminData.password)
                    ? "bg-success-500"
                    : "bg-neutral-300"
                )}
              />
              Una letra minúscula
            </li>
            <li
              className={cn(
                "flex items-center gap-2 text-xs transition-colors",
                /(?=.*\d)/.test(adminData.password)
                  ? "text-success-600 font-medium"
                  : "text-neutral-500"
              )}
            >
              <div
                className={cn(
                  "size-1.5 rounded-full transition-colors",
                  /(?=.*\d)/.test(adminData.password) ? "bg-success-500" : "bg-neutral-300"
                )}
              />
              Un número
            </li>
          </ul>
        </div>
      </div>

      <div className="pt-2 space-y-3">
        <Button
          type="button"
          onClick={handleAdminSubmit}
          variant="gradient"
          size="lg"
          className="w-full shadow-lg shadow-secondary-500/25 hover:shadow-xl hover:shadow-secondary-500/30 transition-all"
          disabled={loading}
          loading={loading}
        >
          {loading ? "Creando cuenta..." : "Crear Administración"}
        </Button>

        <div className="space-y-2">
          <Button
            type="button"
            onClick={() => setStep("institution")}
            variant="ghost"
            size="lg"
            className="w-full group"
            disabled={loading}
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            Volver a datos de institución
          </Button>
          <div className="text-center">
            <Link
              href="/"
              className="text-sm text-neutral-500 hover:text-secondary-600 transition-colors"
            >
              Ir a la página principal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSuccessStep = () => (
    <div className="space-y-8 text-center animate-in fade-in-0 zoom-in-95 duration-700">
      <div className="relative mx-auto flex size-24 items-center justify-center">
        <div className="absolute inset-0 animate-ping-slow rounded-full bg-success-400/20" />
        <div
          className="absolute inset-2 animate-ping-slow rounded-full bg-success-400/30"
          style={{ animationDelay: "0.3s" }}
        />
        <div className="relative flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-success-500 to-success-600 shadow-2xl shadow-success-500/40">
          <CheckCircle2 className="size-11 text-white animate-in zoom-in-0 duration-500 delay-300" />
        </div>
      </div>

      <div className="space-y-3 animate-in slide-in-from-bottom-4 duration-500 delay-200">
        <h1 className="bg-gradient-to-r from-success-600 via-success-700 to-success-600 bg-clip-text text-4xl font-bold text-transparent">
          ¡Solicitud Recibida!
        </h1>
        <p className="text-lg font-semibold text-neutral-900">Tu administración fue registrada exitosamente</p>
        <div className="mx-auto max-w-md space-y-3 text-sm text-neutral-600">
          <p className="leading-relaxed">
            Recibimos la solicitud de registro para{" "}
            <span className="font-semibold text-primary-600">{institutionData.name}</span>.
          </p>
          <div className="rounded-lg border border-primary-200 bg-primary-50/50 p-4">
            <p className="text-sm font-medium text-primary-800 leading-relaxed">
              Nuestro equipo se comunicará contigo al email{" "}
              <span className="font-semibold">{adminData.email}</span> en las próximas 24-48 horas
              para activar tu cuenta y completar el proceso de verificación.
            </p>
          </div>
          <p className="text-xs text-neutral-500">
            Revisá tu casilla de correo regularmente, incluyendo la carpeta de spam.
          </p>
        </div>
      </div>

      <div className="space-y-3 pt-2 animate-in slide-in-from-bottom-4 duration-500 delay-300">
        <Link href="/" className="block">
          <Button
            variant="gradient"
            size="lg"
            className="w-full shadow-lg shadow-success-500/25 hover:shadow-xl hover:shadow-success-500/30 transition-all"
          >
            Volver al inicio
          </Button>
        </Link>
        <p className="text-center text-xs text-neutral-500">
          ¿Ya tenés una cuenta activa?{" "}
          <Link href="/login" className="font-semibold text-primary-600 hover:text-primary-700 transition-colors">
            Iniciá sesión
          </Link>
        </p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 overflow-y-auto overflow-x-hidden">
      {/* Animated gradient background */}
      <div className="fixed inset-0 bg-gradient-to-br from-neutral-50 via-primary-50/40 to-secondary-50/40 transition-all duration-1000 -z-10">
        <div
          className={cn(
            "absolute -top-40 -right-40 size-80 rounded-full bg-gradient-to-br blur-3xl transition-all duration-1000",
            step === "institution"
              ? "from-primary-400/25 to-primary-600/25"
              : step === "admin"
              ? "from-secondary-400/25 to-secondary-600/25"
              : "from-success-400/30 to-success-600/30"
          )}
          style={{ animationDelay: "0s" }}
        />
        <div
          className={cn(
            "absolute -bottom-40 -left-40 size-96 rounded-full bg-gradient-to-tr blur-3xl transition-all duration-1000",
            step === "institution"
              ? "from-secondary-400/20 to-secondary-600/20"
              : step === "admin"
              ? "from-primary-400/20 to-primary-600/20"
              : "from-success-400/25 to-success-600/25"
          )}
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
            <div
              className={cn(
                "absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r bg-[length:200%_100%] animate-shimmer-slow transition-all duration-1000",
                step === "institution" && "from-primary-500 via-secondary-500 to-primary-500",
                step === "admin" && "from-secondary-500 via-primary-500 to-secondary-500",
                step === "success" && "from-success-500 via-success-600 to-success-500"
              )}
            />

            {/* Decorative icon */}
            <div className="absolute -right-8 -top-8 rotate-12 opacity-5">
              {step === "institution" && <Building2 className="size-32 text-primary-600" />}
              {step === "admin" && <Crown className="size-32 text-secondary-600" />}
              {step === "success" && <CheckCircle2 className="size-32 text-success-600" />}
            </div>

            {step !== "success" && renderStepIndicator()}

            <div className="relative">
              {step === "institution" && renderInstitutionStep()}
              {step === "admin" && renderAdminStep()}
              {step === "success" && renderSuccessStep()}
            </div>
          </div>

          {/* Terms footer */}
          {step !== "success" && (
            <div className="mt-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-700 delay-200">
              <p className="text-center text-xs text-neutral-600/80">
                Al registrarte, aceptas nuestros{" "}
                <Link
                  href="#"
                  className="font-medium text-primary-600 hover:text-primary-700 transition-colors"
                >
                  Términos de Servicio
                </Link>{" "}
                y{" "}
                <Link
                  href="#"
                  className="font-medium text-primary-600 hover:text-primary-700 transition-colors"
                >
                  Políticas de Privacidad
                </Link>
              </p>
            </div>
          )}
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

        .animate-shimmer-slow {
          animation: shimmer-slow 8s linear infinite;
        }

        .animate-ping-slow {
          animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite;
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

export default RegisterAdminForm;
