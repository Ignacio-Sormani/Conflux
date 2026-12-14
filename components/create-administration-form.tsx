"use client";

import React, { useEffect, useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { createAdministration } from "@/lib/actions/administrations";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2 } from "lucide-react";

const CreateAdministrationForm = () => {
  const router = useRouter();

  const [state, formAction, isPending] = useActionState(createAdministration, null);

  useEffect(() => {
    if (state?.success) {
      router.push("/superadmin/administrations");
    }
  }, [state?.success, router]);

  return (
    <form className="mx-auto w-full max-w-xl rounded-2xl bg-white p-5 ring-1 ring-neutral-200 sm:p-8" action={formAction} noValidate>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center text-center">
          <h1 className="font-heading text-2xl font-bold text-neutral-900">Crear Administración</h1>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="name">Nombre</Label>
          <Input
            id="name"
            name="name"
            type="text"
            defaultValue={state?.fields?.name}
            maxLength={100}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="address">Dirección</Label>
          <Input
            id="address"
            name="address"
            type="text"
            defaultValue={state?.fields?.address}
            maxLength={500}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="phone">Teléfono de contacto</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={state?.fields?.phone}
            placeholder="+5491123456789"
            maxLength={20}
            required
          />
        </div>

        <div className="grid gap-4 border-t border-neutral-200 pt-6">
          <div>
            <h2 className="font-heading text-lg font-semibold text-neutral-900">
              Administrador designado
            </h2>
            <p className="text-sm text-neutral-600">
              Recibe un correo para activar la cuenta y vincular la cuenta de cobro.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="adminFirstname">Nombre</Label>
              <Input
                id="adminFirstname"
                name="adminFirstname"
                type="text"
                defaultValue={state?.fields?.adminFirstname}
                maxLength={100}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="adminLastname">Apellido</Label>
              <Input
                id="adminLastname"
                name="adminLastname"
                type="text"
                defaultValue={state?.fields?.adminLastname}
                maxLength={100}
                required
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="adminEmail">Email</Label>
            <Input
              id="adminEmail"
              name="adminEmail"
              type="email"
              defaultValue={state?.fields?.adminEmail}
              placeholder="admin@example.com"
              maxLength={254}
              required
            />
          </div>
        </div>
        {state?.message && (
          <div
            className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm ${
              state.success
                ? "bg-success-50 text-success-700"
                : "bg-error-50 text-error-700"
            }`}
          >
            {state.success ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{state.message}</span>
          </div>
        )}
        <Button variant="default" type="submit" className="w-1/3 self-center" disabled={isPending}>
          Crear administración
        </Button>
      </div>
      <div className="text-center text-sm">
        <Button type="button" variant="link" onClick={() => router.back()}>
          Volver
        </Button>
      </div>
    </form>
  );
};

export default CreateAdministrationForm;
