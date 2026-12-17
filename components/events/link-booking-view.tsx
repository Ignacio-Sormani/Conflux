"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { AlertTriangle, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { EventStatusBadge } from "@/components/events/event-status-badge";
import { FormMessage } from "@/components/profile/form-message";
import { FormField, fieldProps } from "@/components/space-management/form-field";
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
import { FULL_HEIGHT_PAGE } from "@/components/work-screen/full-height";
import { DETAIL_TABLE, InfoRow } from "@/components/work-screen/info-row";
import { createEventAndLink, linkBooking } from "@/lib/actions/events";
import type { LinkingData } from "@/lib/data/events";
import { formatNumericDate, formatTimeRange, formatWeekdayDate } from "@/lib/date-format";
import { BookingStatus, EventStatus, SubscriptionPlan } from "@/lib/enums";
import { PLANS } from "@/lib/plans";
import { DESCRIPTION_MAX_LENGTH, formErrors, linkedEventSchema, TEXT_MAX_LENGTH } from "@/lib/validations";

const CARD = "rounded-2xl bg-white p-5 ring-1 ring-neutral-200";
const SECTION_TITLE = "font-heading text-xs font-bold tracking-[0.14em] text-neutral-500 uppercase";

// CU-002-009, prototypes P-009 and P-009v, with the look of the booking flow.
export function LinkBookingView({ data }: { data: LinkingData }) {
  const [state, formAction, isCreating] = useActionState(createEventAndLink, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };
  // Each rejected creation opens the dialog again.
  const [closedLimit, setClosedLimit] = useState<typeof state>(null);
  const [linkingId, setLinkingId] = useState<string | null>(null);
  const [isLinking, startLinking] = useTransition();
  const detailHref = `/client/bookings/${data.bookingId}`;

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(linkedEventSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  function link(eventId: string) {
    setLinkingId(eventId);
    startLinking(async () => {
      const result = await linkBooking(eventId, data.bookingId);
      if (!result.success) toast.error(result.message);
    });
  }

  return (
    <div className={`mx-auto w-full max-w-3xl ${FULL_HEIGHT_PAGE}`}>
      <Link
        href={detailHref}
        className="inline-flex min-h-10 items-center gap-1 self-start text-sm font-medium text-neutral-500 hover:text-primary-700"
      >
        <ChevronLeft className="size-4" />
        Volver al detalle de la reserva
      </Link>
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Vincular Reserva al Evento</h1>

      <section className={CARD}>
        <h2 className={SECTION_TITLE}>Reserva</h2>
        <dl className="mt-2 divide-y divide-neutral-100">
          <InfoRow label="Espacio">{data.spaceName}</InfoRow>
          <InfoRow label="Slot">
            <span className="tabular-nums">
              {formatWeekdayDate(data.startsAt)} | {formatTimeRange(data.startsAt, data.endsAt).replace(" a ", " - ")}
            </span>
          </InfoRow>
          <InfoRow label="Estado">
            <BookingStatusBadge status={BookingStatus.CONFIRMED} />
          </InfoRow>
        </dl>
      </section>

      <section className={CARD}>
        <h2 className={SECTION_TITLE}>Vincular a un evento existente</h2>
        <p className="mt-3 text-sm text-neutral-700">Eventos en estado creado sin reserva vinculada:</p>
        <div className="mt-3 overflow-x-auto">
          <table className={DETAIL_TABLE}>
            <thead className="border-b border-neutral-200">
              <tr>
                <th>Evento</th>
                <th className="w-28 !text-center">Fecha</th>
                <th className="w-28 !text-center">Estado</th>
                <th className="w-32 !text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {data.events.map((event) => (
                <tr key={event.id} className="hover:bg-primary-50/50">
                  <td className="font-medium text-neutral-900">{event.name}</td>
                  <td className="text-center text-neutral-700 tabular-nums">{formatNumericDate(event.date)}</td>
                  <td className="text-center">
                    <EventStatusBadge status={EventStatus.CREATED} />
                  </td>
                  <td className="text-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isLinking}
                      loading={isLinking && linkingId === event.id}
                      onClick={() => link(event.id)}
                    >
                      Vincular
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 rounded-lg bg-primary-50 p-3 text-xs text-primary-900 ring-1 ring-primary-200">
          Al vincular, el evento toma la fecha y el horario de la reserva y el espacio como lugar.
        </p>
      </section>

      <form action={formAction} onSubmit={validateFields} noValidate className="flex flex-1 flex-col">
        <input type="hidden" name="bookingId" value={data.bookingId} />
        <section className={`${CARD} flex-1`}>
          <h2 className={SECTION_TITLE}>O crear un evento nuevo</h2>
          <div className="mt-3 space-y-4 text-sm text-neutral-700">
            <FormField id="name" label="Nombre" required error={errors.name}>
              <Input
                {...fieldProps("name", errors, state?.fields?.name ?? "")}
                placeholder="Nombre del evento"
                maxLength={TEXT_MAX_LENGTH}
              />
            </FormField>
            <p>Fecha: {formatWeekdayDate(data.startsAt, true)} (tomada de la reserva)</p>
            <p>Capacidad máxima: {data.spaceCapacity} (capacidad del espacio)</p>
            <FormField id="description" label="Descripción" error={errors.description}>
              <Textarea
                id="description"
                name="description"
                defaultValue={state?.fields?.description ?? ""}
                placeholder="Descripción del evento (opcional)"
                maxLength={DESCRIPTION_MAX_LENGTH}
                rows={3}
              />
            </FormField>
            {!state?.errors && !state?.activeEventLimit && <FormMessage state={state} />}
            <div className="flex justify-end">
              <Button type="submit" variant="gradient" size="lg" disabled={isCreating} loading={isCreating}>
                Crear evento y vincular
              </Button>
            </div>
          </div>
        </section>
      </form>

      <AlertDialog open={state?.activeEventLimit !== undefined && closedLimit !== state}>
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
                <p>
                  Podés vincular la reserva a uno de tus eventos existentes
                  {state?.activeEventLimit?.planName === PLANS[SubscriptionPlan.PREMIUM].name
                    ? " o pasar al plan Profesional."
                    : "."}
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setClosedLimit(state)}>Volver</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
