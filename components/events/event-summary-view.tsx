"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, ClipboardList, ExternalLink, Globe, Mail, Users } from "lucide-react";
import { useEventStatusChange } from "@/components/events/event-status-dialog";
import { Button } from "@/components/ui/button";
import { DAY_MS, startOfArgentinaDay } from "@/lib/argentina-time";
import type { EventSummary } from "@/lib/data/events";
import { formatEventDate } from "@/lib/date-format";
import { EventStatus } from "@/lib/enums";
import { cn } from "@/lib/utils";

function StatTile({
  icon: Icon,
  label,
  value,
  detail,
  progress,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  detail?: string;
  progress?: number;
}) {
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
      <p className="flex items-center gap-2 text-xs font-medium text-neutral-500">
        <Icon className="size-4 text-primary-500" />
        {label}
      </p>
      <p className="mt-2 font-heading text-2xl font-bold text-neutral-900 tabular-nums">{value}</p>
      {detail && <p className="text-xs text-neutral-500">{detail}</p>}
      {progress !== undefined && (
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-neutral-100"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label}
        >
          <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-secondary-500" style={{ width: `${progress}%` }} />
        </div>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-2.5 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-sm text-neutral-500">{label}</dt>
      <dd className="text-sm whitespace-pre-line text-neutral-900">{children}</dd>
    </div>
  );
}

// Days until the event, counted in Argentine days.
function daysLeft(date: string) {
  return Math.round((startOfArgentinaDay(new Date(date)).getTime() - startOfArgentinaDay(new Date()).getTime()) / DAY_MS);
}

// The summary tab of an event, with the look of its mockup.
export function EventSummaryView({ event }: { event: EventSummary }) {
  const { open, dialog } = useEventStatusChange();
  const remaining = daysLeft(event.date);
  const active = event.status === EventStatus.CREATED || event.status === EventStatus.CONFIRMED;
  const progress = Math.min(100, Math.round((event.confirmed / event.maxCapacity) * 100));
  const guestsHref = `/client/events/${event.id}/guests`;
  const showDaysLeft = active && remaining >= 0;
  const hasActions = event.canCancel || event.canConfirm || event.canFinalize || event.canEdit;

  return (
    <div className="space-y-6">
      <div className={cn("grid gap-3", showDaysLeft && "sm:grid-cols-2")}>
        {showDaysLeft && (
          <StatTile
            icon={CalendarClock}
            label="Faltan"
            value={`${remaining} ${remaining === 1 ? "día" : "días"}`}
            detail="para el evento"
          />
        )}
        <StatTile
          icon={Users}
          label="Invitados confirmados"
          value={`${event.confirmed} / ${event.maxCapacity}`}
          detail={`${event.pending} pendientes`}
          progress={progress}
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-neutral-900">
              <ClipboardList className="size-5 text-primary-500" />
              Datos del evento
            </h2>
            <dl className="mt-3 divide-y divide-neutral-100">
              <Row label="Fecha y hora">{formatEventDate(event.date)}</Row>
              {event.place && <Row label="Lugar">{event.place}</Row>}
              <Row label="Capacidad máxima">{event.maxCapacity}</Row>
              {event.linkedBooking && (
                <Row label="Reserva vinculada">
                  {event.linkedBooking.spaceName}{" "}
                  <Link
                    href={`/client/bookings/${event.linkedBooking.id}`}
                    className="font-medium text-primary-600 hover:text-primary-700"
                  >
                    (Ver reserva)
                  </Link>
                </Row>
              )}
              {event.description && <Row label="Descripción">{event.description}</Row>}
              {event.pageText && <Row label="Texto de la página">{event.pageText}</Row>}
            </dl>

            {hasActions && (
              <div className="mt-4 flex flex-col-reverse gap-2 border-t border-neutral-100 pt-4 sm:flex-row sm:items-center">
                {event.canCancel && (
                  <Button type="button" variant="ghost" className="sm:mr-auto" onClick={() => open(event, "cancel")}>
                    Cancelar evento
                  </Button>
                )}
                <div className="flex flex-col-reverse gap-2 sm:ml-auto sm:flex-row">
                  {event.canEdit && (
                    <Button asChild variant="outline">
                      <Link href={`/client/events/${event.id}/edit`}>Editar</Link>
                    </Button>
                  )}
                  {event.canConfirm && (
                    <Button type="button" variant="success" onClick={() => open(event, "confirm")}>
                      Confirmar evento
                    </Button>
                  )}
                  {event.canFinalize && (
                    <Button type="button" variant="gradient" onClick={() => open(event, "finalize")}>
                      Finalizar evento
                    </Button>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <Link
            href={guestsHref}
            className="group block rounded-2xl bg-white p-5 ring-1 ring-neutral-200 transition hover:ring-primary-300"
          >
            <p className="flex items-center justify-between font-heading text-base font-semibold text-neutral-900">
              <span className="flex items-center gap-2">
                <Users className="size-5 text-primary-500" />
                Lista de invitados
              </span>
              <ArrowRight className="size-4 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:text-primary-600" />
            </p>
            <p className="mt-3 font-heading text-3xl font-bold text-neutral-900 tabular-nums">
              {event.confirmed}
              <span className="text-lg font-semibold text-neutral-400"> / {event.maxCapacity}</span>
            </p>
            <p className="text-sm text-neutral-500">confirmados</p>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-neutral-500">
              <Mail className="size-3.5" />
              Invitaciones y recordatorios por correo
            </p>
          </Link>

          {event.status === EventStatus.CONFIRMED && (
            <section className="relative overflow-hidden rounded-2xl bg-brand p-5 text-white">
              <div className="brand-glow absolute -top-16 -right-16 size-48" aria-hidden="true" />
              <div className="relative">
                <h2 className="flex items-center gap-2 font-heading text-base font-semibold">
                  <Globe className="size-5 text-primary-300" />
                  Página del evento
                </h2>
                <p className="mt-2 text-sm text-neutral-200">Tus invitados confirman su asistencia desde acá.</p>
                <Button
                  asChild
                  variant="outline"
                  className="mt-4 border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  <a href={`/events/${event.id}`} target="_blank" rel="noopener noreferrer">
                    Ver la página
                    <ExternalLink className="size-4" />
                  </a>
                </Button>
              </div>
            </section>
          )}
        </aside>
      </div>

      {dialog}
    </div>
  );
}
