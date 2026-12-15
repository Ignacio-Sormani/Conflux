"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, UserPlus } from "lucide-react";
import { FormMessage } from "@/components/profile/form-message";
import { FormField, fieldProps } from "@/components/space-management/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/components/work-screen/section-card";
import { createAdministration } from "@/lib/actions/administrations";
import { createAdministrationSchema, formErrors, TEXT_MAX_LENGTH } from "@/lib/validations";

// The Super Admin creates the administration with its designated administrator,
// who activates the account with the emailed code.
export function CreateAdministrationForm() {
  const [state, formAction, isPending] = useActionState(createAdministration, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };
  const value = (field: string) => state?.fields?.[field] ?? "";

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(createAdministrationSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  return (
    <div className="space-y-5 md:space-y-6">
      <Link
        href="/superadmin/administrations"
        className="inline-flex min-h-12 items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-600 md:min-h-8"
      >
        <ArrowLeft className="size-4" />
        Volver a Administraciones
      </Link>

      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Nueva administración</h1>

      <form action={formAction} onSubmit={validateFields} noValidate className="space-y-5 md:space-y-6">
        <div className="grid gap-5 md:gap-6 lg:grid-cols-2">
          <SectionCard icon={Building2} title="Datos de la administración">
            <div className="space-y-4">
              <FormField id="name" label="Nombre" required error={errors.name}>
                <Input {...fieldProps("name", errors, value("name"))} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
              </FormField>
              <FormField id="address" label="Dirección" required error={errors.address}>
                <Input {...fieldProps("address", errors, value("address"))} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
              </FormField>
              <FormField id="phone" label="Teléfono" required error={errors.phone}>
                <Input {...fieldProps("phone", errors, value("phone"))} type="tel" maxLength={20} inputSize="lg" />
              </FormField>
            </div>
          </SectionCard>

          <SectionCard icon={UserPlus} title="Administrador designado">
            <div className="space-y-4">
              <FormField id="adminFirstname" label="Nombre" required error={errors.adminFirstname}>
                <Input
                  {...fieldProps("adminFirstname", errors, value("adminFirstname"))}
                  maxLength={TEXT_MAX_LENGTH}
                  inputSize="lg"
                />
              </FormField>
              <FormField id="adminLastname" label="Apellido" required error={errors.adminLastname}>
                <Input
                  {...fieldProps("adminLastname", errors, value("adminLastname"))}
                  maxLength={TEXT_MAX_LENGTH}
                  inputSize="lg"
                />
              </FormField>
              <FormField id="adminEmail" label="Email" required error={errors.adminEmail}>
                <Input {...fieldProps("adminEmail", errors, value("adminEmail"))} type="email" inputSize="lg" />
              </FormField>
            </div>
          </SectionCard>
        </div>

        {!state?.errors && <FormMessage state={state} />}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button asChild variant="ghost" size="lg">
            <Link href="/superadmin/administrations">Cancelar</Link>
          </Button>
          <Button type="submit" variant="gradient" size="lg" disabled={isPending} loading={isPending}>
            Crear administración
          </Button>
        </div>
      </form>
    </div>
  );
}
