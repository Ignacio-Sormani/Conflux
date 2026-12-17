"use client";

import Link from "next/link";
import { CalendarClock, ClipboardList, Users } from "lucide-react";
import { useEventStatusChange } from "@/components/events/event-status-dialog";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/work-screen/info-row";
import { SectionCard } from "@/components/work-screen/section-card";
import { StatCard } from "@/components/work-screen/stat-card";
import { DAY_MS, startOfArgentinaDay } from "@/lib/argentina-time";
import type { EventSummary } from "@/lib/data/events";
import { formatEventDate } from "@/lib/date-format";
import { EventStatus } from "@/lib/enums";

// Days until the event, counted in Argentine days.
function daysLeft(date: string) {
  return Math.round((startOfArgentinaDay(new Date(date)).getTime() - startOfArgentinaDay(new Date()).getTime()) / DAY_MS);
}

// The summary tab of an event.
export function EventSummaryView({ event }: { event: EventSummary }) {
  const { open, dialog } = useEventStatusChange();
  const remaining = daysLeft(event.date);
  const active = event.status === EventStatus.CREATED || event.status === EventStatus.CONFIRMED;
  const progress = Math.min(100, Math.round((event.confirmed / event.maxCapacity) * 100));

  return (
    <div className="space-y-5 md:space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        {active && remaining >= 0 && (
          <StatCard
            icon={CalendarClock}
            iconClass="bg-primary-100 text-primary-600"
            label="Faltan"
            value={`${remaining} ${remaining === 1 ? "día" : "días"}`}
          />
        )}
        <StatCard
          icon={Users}
          iconClass="bg-success-100 text-success-600"
          label="Confirmados"
          value={`${event.confirmed} / ${event.maxCapacity}`}
        >
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-100"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Confirmados"
          >
            <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-secondary-500" style={{ width: `${progress}%` }} />
          </div>
        </StatCard>
      </div>

      <SectionCard icon={ClipboardList} title="Datos del evento">
        <dl className="divide-y divide-neutral-100">
          <InfoRow label="Fecha y hora">{formatEventDate(event.date)}</InfoRow>
          {event.place && <InfoRow label="Lugar">{event.place}</InfoRow>}
          <InfoRow label="Capacidad máxima">{event.maxCapacity}</InfoRow>
          {event.linkedBooking && (
            <InfoRow label="Reserva vinculada">
              {event.linkedBooking.spaceName}{" "}
              <Link
                href={`/client/bookings/${event.linkedBooking.id}`}
                className="font-medium text-primary-600 hover:text-primary-700"
              >
                (Ver reserva)
              </Link>
            </InfoRow>
          )}
          {event.description && <InfoRow label="Descripción">{event.description}</InfoRow>}
          {event.pageText && <InfoRow label="Texto de la página">{event.pageText}</InfoRow>}
        </dl>
      </SectionCard>

      {(event.canCancel || event.canConfirm || event.canFinalize || event.canEdit) && (
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {event.canCancel && (
            <Button type="button" variant="outline" className="text-error-600" onClick={() => open(event, "cancel")}>
              Cancelar evento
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
          {event.canEdit && (
            <Button asChild variant="gradient">
              <Link href={`/client/events/${event.id}/edit`}>Editar</Link>
            </Button>
          )}
        </div>
      )}

      {dialog}
    </div>
  );
}
