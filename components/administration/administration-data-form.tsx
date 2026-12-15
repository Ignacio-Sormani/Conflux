"use client";

import { useActionState, useState } from "react";
import { Building2 } from "lucide-react";
import { FormMessage } from "@/components/profile/form-message";
import { FormField, fieldProps } from "@/components/space-management/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/components/work-screen/section-card";
import { modifyAdministration } from "@/lib/actions/administrations";
import type { AdministrationDetail } from "@/lib/data/administrations";
import { administrationSchema, formErrors, TEXT_MAX_LENGTH } from "@/lib/validations";

interface AdministrationDataFormProps {
  administration: AdministrationDetail;
  // The Super Admin names the administration it edits; an administrator edits their own.
  bySuperadmin?: boolean;
}

export function AdministrationDataForm({ administration, bySuperadmin = false }: AdministrationDataFormProps) {
  const [state, formAction, isPending] = useActionState(modifyAdministration, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };
  const value = (field: "name" | "address" | "phone") => state?.fields?.[field] ?? administration[field];

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(administrationSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  return (
    <SectionCard icon={Building2} title="Datos de la administración">
      <form action={formAction} onSubmit={validateFields} noValidate className="space-y-4">
        {bySuperadmin && <input type="hidden" name="administrationId" value={administration.id} />}
        <FormField id="name" label="Nombre" required error={errors.name}>
          <Input {...fieldProps("name", errors, value("name"))} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
        </FormField>
        <FormField id="address" label="Dirección" required error={errors.address}>
          <Input {...fieldProps("address", errors, value("address"))} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
        </FormField>
        <FormField id="phone" label="Teléfono" required error={errors.phone} className="sm:max-w-xs">
          <Input {...fieldProps("phone", errors, value("phone"))} type="tel" maxLength={20} inputSize="lg" />
        </FormField>

        {!state?.errors && <FormMessage state={state} />}

        <div className="flex justify-end border-t border-neutral-100 pt-4">
          <Button type="submit" variant="gradient" size="lg" disabled={isPending} loading={isPending}>
            Guardar cambios
          </Button>
        </div>
      </form>
    </SectionCard>
  );
}
