"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarCheck, CalendarDays, Eye, Flag, Pencil, Plus, Search, XCircle } from "lucide-react";
import { EVENT_STATUS_LABELS, EventStatusBadge } from "@/components/events/event-status-badge";
import { useEventStatusChange, type EventStatusChange } from "@/components/events/event-status-dialog";
import { ListEmptyState } from "@/components/list-empty-state";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ActionButton } from "@/components/work-screen/action-button";
import { FULL_HEIGHT_PAGE } from "@/components/work-screen/full-height";
import type { EventListItem } from "@/lib/data/events";
import { formatSlotDateTime } from "@/lib/date-format";
import { EventStatus } from "@/lib/enums";
import { cn } from "@/lib/utils";

interface RowActionsProps {
  event: EventListItem;
  align?: "center" | "end";
  onChange: (event: EventListItem, change: EventStatusChange) => void;
}

function RowActions({ event, align = "end", onChange }: RowActionsProps) {
  const router = useRouter();
  return (
    <span className={cn("flex gap-1", align === "center" ? "justify-center" : "justify-end")}>
      {event.canEdit && (
        <ActionButton
          label="Editar"
          ariaLabel={`Editar ${event.name}`}
          icon={Pencil}
          tone="primary"
          onClick={() => router.push(`/client/events/${event.id}/edit`)}
        />
      )}
      {event.canConfirm && (
        <ActionButton
          label="Confirmar"
          ariaLabel={`Confirmar ${event.name}`}
          icon={CalendarCheck}
          tone="success"
          onClick={() => onChange(event, "confirm")}
        />
      )}
      {event.canFinalize && (
        <ActionButton
          label="Finalizar"
          ariaLabel={`Finalizar ${event.name}`}
          icon={Flag}
          tone="primary"
          onClick={() => onChange(event, "finalize")}
        />
      )}
      <ActionButton
        label="Ver detalle"
        ariaLabel={`Ver el detalle de ${event.name}`}
        icon={Eye}
        tone="primary"
        onClick={() => router.push(`/client/events/${event.id}`)}
      />
      {event.canCancel && (
        <ActionButton
          label="Cancelar"
          ariaLabel={`Cancelar ${event.name}`}
          icon={XCircle}
          tone="error"
          onClick={() => onChange(event, "cancel")}
        />
      )}
    </span>
  );
}

interface EventsViewProps {
  events: EventListItem[];
  canManage: boolean;
}

const ALL = "ALL";

// The search ignores capitals and accents.
function normalize(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
}

export function EventsView({ events, canManage }: EventsViewProps) {
  const { open: openChange, dialog } = useEventStatusChange();
  const [name, setName] = useState("");
  const [status, setStatus] = useState<EventStatus | typeof ALL>(ALL);

  const visible = events.filter(
    (event) => (status === ALL || event.status === status) && normalize(event.name).includes(normalize(name))
  );

  const header = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Mis Eventos</h1>
      {canManage && events.length > 0 && (
        <Button asChild variant="gradient" className="w-full sm:w-auto">
          <Link href="/client/events/new">
            <Plus className="size-4" />
            Nuevo evento
          </Link>
        </Button>
      )}
    </div>
  );

  if (events.length === 0) {
    return (
      <div className="flex flex-col gap-5">
        {header}
        <ListEmptyState
          icon={CalendarDays}
          title="No hay eventos registrados."
          action={canManage ? { label: "Nuevo evento", icon: Plus, href: "/client/events/new" } : undefined}
        />
      </div>
    );
  }

  return (
    <div className={FULL_HEIGHT_PAGE}>
      {header}

      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200">
        <div className="grid gap-2 border-b border-neutral-100 p-4 sm:grid-cols-[1fr_minmax(0,13rem)]">
          <label className="relative">
            <span className="sr-only">Buscar por nombre</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              placeholder="Buscar por nombre..."
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-12 w-full rounded-lg border border-neutral-300 bg-white pr-3 pl-9 text-sm text-neutral-900 outline-none transition-all hover:border-primary-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 md:h-10"
            />
          </label>
          <Select value={status} onValueChange={(value) => setStatus(value as EventStatus | typeof ALL)}>
            <SelectTrigger aria-label="Filtrar por estado" className="h-12 rounded-lg md:h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL} className="min-h-10">
                Todos los estados
              </SelectItem>
              {Object.values(EventStatus).map((value) => (
                <SelectItem key={value} value={value} className="min-h-10">
                  {EVENT_STATUS_LABELS[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1">
          <table className="hidden w-full table-fixed text-sm lg:table">
            <thead className="bg-neutral-50">
              <tr className="border-b border-neutral-200 text-center text-xs text-neutral-500 [&>th]:px-3 [&>th]:py-3 [&>th]:font-medium [&>th:not(:last-child)]:border-r [&>th:not(:last-child)]:border-neutral-200 [&>th:first-child]:pl-4 [&>th:first-child]:text-left">
                <th className="w-36">Estado</th>
                <th className="!text-left">Evento</th>
                <th className="w-36">Fecha</th>
                <th className="hidden w-56 xl:table-cell">Lugar</th>
                <th className="w-28">Capacidad</th>
                <th className="w-44">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {visible.map((event) => (
                <tr
                  key={event.id}
                  className="text-center transition-colors hover:bg-primary-50/50 [&>td]:px-3 [&>td]:py-3 [&>td:first-child]:pl-4 [&>td:first-child]:text-left"
                >
                  <td>
                    <EventStatusBadge status={event.status} />
                  </td>
                  <td className="truncate text-left font-medium text-neutral-900">{event.name}</td>
                  <td className="text-neutral-700 tabular-nums">{formatSlotDateTime(event.date)}</td>
                  <td className="hidden truncate text-neutral-700 xl:table-cell">{event.place ?? "—"}</td>
                  <td className="text-neutral-700 tabular-nums">{event.maxCapacity}</td>
                  <td>
                    <RowActions event={event} align="center" onChange={openChange} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="divide-y divide-neutral-100 lg:hidden">
            {visible.map((event) => (
              <li key={event.id} className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-primary-50/50">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="truncate text-sm font-semibold text-neutral-900">{event.name}</p>
                  <p className="text-xs text-neutral-500 tabular-nums">
                    {formatSlotDateTime(event.date)}
                    {event.place && ` · ${event.place}`}
                  </p>
                  <EventStatusBadge status={event.status} />
                </div>
                <RowActions event={event} onChange={openChange} />
              </li>
            ))}
          </ul>
        </div>

        <p className="border-t border-neutral-100 px-4 py-3 text-sm text-neutral-600">
          Mostrando <span className="font-semibold text-neutral-900">{visible.length}</span> de{" "}
          <span className="font-semibold text-neutral-900">{events.length}</span> eventos
        </p>
      </section>

      {dialog}
    </div>
  );
}
