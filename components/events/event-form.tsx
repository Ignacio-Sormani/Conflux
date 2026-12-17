"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, CalendarDays } from "lucide-react";
import { FormMessage } from "@/components/profile/form-message";
import { FormField, fieldProps, TimeSelect } from "@/components/space-management/form-field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { DialogIcon } from "@/components/work-screen/dialog-icon";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SectionCard } from "@/components/work-screen/section-card";
import { createEvent, modifyEvent } from "@/lib/actions/events";
import type { EventFormData } from "@/lib/data/events";
import { DESCRIPTION_MAX_LENGTH, eventDetailsSchema, eventSchema, formErrors, TEXT_MAX_LENGTH } from "@/lib/validations";

type EventField = Exclude<keyof EventFormData, "id" | "scheduleFixed">;

export function EventForm({ event }: { event?: EventFormData }) {
  const router = useRouter();
  const isEditing = event !== undefined;
  const scheduleFixed = event?.scheduleFixed ?? false;
  const [state, formAction, isPending] = useActionState(isEditing ? modifyEvent : createEvent, null);

  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };

  function validateFields(formEvent: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(scheduleFixed ? eventDetailsSchema : eventSchema, formEvent.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) formEvent.preventDefault();
  }

  const value = (field: EventField) => state?.fields?.[field] ?? event?.[field] ?? "";
  // A fixed date, time and place are shown but not sent.
  const fixedProps = (field: EventField) =>
    scheduleFixed ? { id: field, defaultValue: value(field), disabled: true } : fieldProps(field, errors, value(field));

  return (
    <div className="mx-auto max-w-3xl space-y-5 md:space-y-6">
      <Link
        href="/client/events"
        className="inline-flex min-h-12 items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-600 md:min-h-8"
      >
        <ArrowLeft className="size-4" />
        Volver a Mis Eventos
      </Link>

      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">
        {isEditing ? "Modificar evento" : "Crear evento"}
      </h1>

      <form action={formAction} onSubmit={validateFields} className="space-y-5 md:space-y-6" noValidate>
        {event && <input type="hidden" name="id" value={event.id} />}

        <SectionCard icon={CalendarDays} title="Datos del evento">
          <div className="space-y-4">
            <FormField id="name" label="Nombre" required error={errors.name}>
              <Input {...fieldProps("name", errors, value("name"))} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
            </FormField>

            <FormField id="description" label="Descripción" error={errors.description}>
              <Textarea {...fieldProps("description", errors, value("description"))} maxLength={DESCRIPTION_MAX_LENGTH} rows={3} />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-[1fr_10rem_10rem]">
              <FormField id="date" label="Fecha" required error={errors.date}>
                <Input {...fixedProps("date")} type="date" inputSize="lg" />
              </FormField>
              {scheduleFixed ? (
                <FormField id="time" label="Hora" required>
                  <Input {...fixedProps("time")} inputSize="lg" />
                </FormField>
              ) : (
                <TimeSelect field="time" label="Hora" error={errors.time} defaultValue={value("time")} />
              )}
              <FormField id="maxCapacity" label="Capacidad máxima" required error={errors.maxCapacity}>
                <Input
                  {...fieldProps("maxCapacity", errors, value("maxCapacity"))}
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  inputSize="lg"
                />
              </FormField>
            </div>

            <FormField id="place" label="Lugar" error={errors.place}>
              <Input {...fixedProps("place")} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
            </FormField>

            <FormField id="pageText" label="Texto de la página" error={errors.pageText}>
              <Textarea {...fieldProps("pageText", errors, value("pageText"))} maxLength={DESCRIPTION_MAX_LENGTH} rows={4} />
            </FormField>
          </div>
        </SectionCard>

        <FormMessage state={state} />

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button asChild variant="ghost" size="lg">
            <Link href="/client/events">Cancelar</Link>
          </Button>
          <Button type="submit" variant="gradient" size="lg" disabled={isPending} loading={isPending}>
            Guardar
          </Button>
        </div>
      </form>

      <AlertDialog open={state?.activeEventLimit !== undefined}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <DialogIcon icon={AlertTriangle} tone="warning" />
            <AlertDialogTitle>No se puede crear el evento</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>
                  Ya tenés {state?.activeEventLimit?.count} eventos activos, el máximo de tu plan{" "}
                  {state?.activeEventLimit?.planName}.
                </p>
                <p>Se cuentan los eventos creados y confirmados.</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => router.push("/client/events")}>Volver</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
