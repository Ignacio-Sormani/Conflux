"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertTriangle, UserPen, UserPlus } from "lucide-react";
import { FormMessage } from "@/components/profile/form-message";
import { FormField, fieldProps } from "@/components/space-management/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/components/work-screen/section-card";
import { registerGuest, updateGuest } from "@/lib/actions/guests";
import type { GuestFormData } from "@/lib/data/guests";
import { formErrors, guestSchema, TEXT_MAX_LENGTH } from "@/lib/validations";

type GuestField = Exclude<keyof GuestFormData, "id">;

export function GuestForm({ eventId, guest }: { eventId: string; guest?: GuestFormData }) {
  const isEditing = guest !== undefined;
  const [state, formAction, isPending] = useActionState(isEditing ? updateGuest : registerGuest, null);
  const value = (field: GuestField) => state?.fields?.[field] ?? guest?.[field] ?? "";

  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };
  const [email, setEmail] = useState(value("email"));

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(guestSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  const listHref = `/client/events/${eventId}/guests`;

  return (
    <SectionCard
      icon={isEditing ? UserPen : UserPlus}
      title={isEditing ? "Modificar invitado" : "Agregar invitado"}
      className="mx-auto max-w-3xl"
    >
      <form action={formAction} onSubmit={validateFields} className="space-y-4" noValidate>
        <input type="hidden" name="eventId" value={eventId} />
        {guest && <input type="hidden" name="id" value={guest.id} />}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="firstname" label="Nombre" required error={errors.firstname}>
            <Input {...fieldProps("firstname", errors, value("firstname"))} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
          </FormField>
          <FormField id="lastname" label="Apellido" required error={errors.lastname}>
            <Input {...fieldProps("lastname", errors, value("lastname"))} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
          </FormField>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="email" label="Correo electrónico" error={errors.email}>
            <Input
              {...fieldProps("email", errors, value("email"))}
              type="email"
              maxLength={TEXT_MAX_LENGTH}
              inputSize="lg"
              onChange={(event) => setEmail(event.target.value)}
            />
          </FormField>
          <FormField id="phone" label="Teléfono" error={errors.phone}>
            <Input {...fieldProps("phone", errors, value("phone"))} type="tel" maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
          </FormField>
        </div>
        <FormField id="description" label="Descripción" error={errors.description}>
          <Input {...fieldProps("description", errors, value("description"))} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
        </FormField>

        {email.trim() === "" && (
          <p className="flex items-start gap-2 rounded-xl bg-warning-50 p-4 text-sm font-medium text-warning-800 ring-1 ring-warning-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            Sin correo electrónico, el invitado no recibe la invitación ni las comunicaciones y se acredita buscándolo
            por nombre.
          </p>
        )}

        <FormMessage state={state} />

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button asChild variant="ghost" size="lg">
            <Link href={listHref}>Cancelar</Link>
          </Button>
          <Button type="submit" variant="gradient" size="lg" disabled={isPending} loading={isPending}>
            Guardar
          </Button>
        </div>
      </form>
    </SectionCard>
  );
}
