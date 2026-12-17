"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { CircleCheck, CircleX, Clock, Info, Lock, Mail, MessageSquareReply, Pencil, Search, Send, Trash2, UserPlus, Users } from "lucide-react";
import { InvitationStatusBadge } from "@/components/events/invitation-status-badge";
import { CapacityReachedDialog, RegisterResponseDialog } from "@/components/events/register-response-dialog";
import { RemoveGuestDialog, type RemovalTarget } from "@/components/events/remove-guest-dialog";
import { ListEmptyState } from "@/components/list-empty-state";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ActionButton } from "@/components/work-screen/action-button";
import { getGuestToAnswer, prepareGuestRemoval, removeGuest, type GuestToAnswer } from "@/lib/actions/guests";
import type { GuestFilter, GuestList, GuestListItem } from "@/lib/data/guests";
import { formatDayMonth } from "@/lib/date-format";
import { cn } from "@/lib/utils";

const ALL = "all";
const SEARCH_DELAY_MS = 300;

const FILTER_LABELS: Record<GuestFilter, string> = {
  CONFIRMED: "Confirmados",
  PENDING: "Pendientes",
  DECLINED: "Declinados",
  NOT_SENT: "Sin enviar",
};

interface GuestsViewProps {
  eventId: string;
  list: GuestList;
  filter?: GuestFilter;
  text?: string;
}

function TotalCard({
  icon: Icon,
  iconClass,
  label,
  value,
  caption,
  active,
  onClick,
}: {
  icon: React.ElementType;
  iconClass: string;
  label: string;
  value: number;
  caption?: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex items-center gap-3 rounded-2xl bg-white p-4 text-left ring-1 ring-neutral-200 transition-all hover:-translate-y-0.5 hover:ring-primary-300",
        active && "ring-2 ring-primary-500"
      )}
    >
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", iconClass)}>
        <Icon className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-medium text-neutral-500">{label}</span>
        <span className="font-heading text-2xl font-bold tabular-nums text-neutral-900">
          {value}
          {caption && <span className="text-sm font-semibold text-neutral-400"> {caption}</span>}
        </span>
      </span>
    </button>
  );
}

export function GuestsView({ eventId, list, filter, text }: GuestsViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { access, totals } = list;
  const [isFiltering, startFiltering] = useTransition();
  const [isRemoving, startRemoving] = useTransition();
  const [search, setSearch] = useState(text ?? "");
  const [guestToRemove, setGuestToRemove] = useState<RemovalTarget | null>(null);
  const [isOpeningResponse, startOpeningResponse] = useTransition();
  const [guestToAnswer, setGuestToAnswer] = useState<GuestToAnswer | null>(null);
  const [capacityReached, setCapacityReached] = useState<number | null>(null);
  const closeRemoval = useCallback(() => setGuestToRemove(null), []);
  const closeResponse = useCallback(() => setGuestToAnswer(null), []);
  const closeCapacity = useCallback(() => setCapacityReached(null), []);

  // The filters live in the address, so the server applies them.
  function applyFilters(next: { filter?: GuestFilter; text?: string }) {
    const merged = { filter, text, ...next };
    const searchParams = new URLSearchParams();
    if (merged.filter) searchParams.set("status", merged.filter);
    if (merged.text) searchParams.set("text", merged.text);
    startFiltering(() => router.replace(searchParams.size ? `${pathname}?${searchParams}` : pathname, { scroll: false }));
  }

  // The search waits until the user stops typing.
  useEffect(() => {
    if (search.trim() === (text ?? "")) return;
    const timer = setTimeout(() => applyFilters({ text: search.trim() || undefined }), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the typed text restarts the wait
  }, [search]);

  function toggleFilter(value: GuestFilter) {
    applyFilters({ filter: filter === value ? undefined : value });
  }

  function askRemoval(guest: GuestListItem) {
    startRemoving(async () => {
      const removal = await prepareGuestRemoval(guest.id);
      if (!removal) {
        toast.error("No se pudo quitar al invitado");
        return;
      }
      setGuestToRemove({ id: guest.id, firstname: guest.firstname, lastname: guest.lastname, ...removal });
    });
  }

  function askResponse(guestId: string) {
    startOpeningResponse(async () => {
      const guest = await getGuestToAnswer(guestId);
      if (!guest) {
        toast.error("No se puede registrar la respuesta de este invitado");
        return;
      }
      setGuestToAnswer(guest);
    });
  }

  function confirmRemoval(guestId: string) {
    startRemoving(async () => {
      const result = await removeGuest(guestId);
      if (result.success) {
        toast.success(result.message);
        setGuestToRemove(null);
      } else {
        toast.error(result.message);
      }
    });
  }

  const addButton = access.canAdd && (
    <Button asChild variant="gradient">
      <Link href={`/client/events/${eventId}/guests/new`}>
        <UserPlus className="size-4" />
        Agregar invitado
      </Link>
    </Button>
  );

  const notice = access.notice && (
    <p
      className={cn(
        "flex items-start gap-2 rounded-xl p-4 text-sm font-medium ring-1",
        access.notice === "CREATED"
          ? "bg-primary-50 text-primary-800 ring-primary-200"
          : "bg-warning-50 text-warning-800 ring-warning-200"
      )}
    >
      {access.notice === "CREATED" ? <Info className="mt-0.5 size-4 shrink-0" /> : <Lock className="mt-0.5 size-4 shrink-0" />}
      {access.notice === "CREATED"
        ? "Confirmá el evento para publicarlo y enviar las invitaciones."
        : "La acreditación está habilitada: la lista de invitados se cerró."}
    </p>
  );

  if (list.total === 0) {
    return (
      <div className="space-y-5">
        {notice}
        <ListEmptyState
          icon={Users}
          title="Todavía no hay invitados en este evento."
          action={
            access.canAdd
              ? { label: "Agregar invitado", icon: UserPlus, href: `/client/events/${eventId}/guests/new` }
              : undefined
          }
        />
      </div>
    );
  }

  function rowActions(guest: GuestListItem, align: "center" | "end") {
    const name = `${guest.firstname} ${guest.lastname}`;
    return (
      <span className={cn("flex gap-1", align === "center" ? "justify-center" : "justify-end")}>
        {access.canEdit && (
          <ActionButton
            label="Editar"
            ariaLabel={`Editar a ${name}`}
            icon={Pencil}
            tone="primary"
            onClick={() => router.push(`/client/events/${eventId}/guests/${guest.id}/edit`)}
          />
        )}
        {guest.canRegisterResponse && (
          <ActionButton
            label="Registrar respuesta"
            ariaLabel={`Registrar la respuesta de ${name}`}
            icon={MessageSquareReply}
            tone="secondary"
            pending={isOpeningResponse}
            onClick={() => askResponse(guest.id)}
          />
        )}
        {access.canRemove && (
          <ActionButton
            label="Quitar"
            ariaLabel={`Quitar a ${name}`}
            icon={Trash2}
            tone="error"
            pending={isRemoving && guestToRemove === null}
            onClick={() => askRemoval(guest)}
          />
        )}
      </span>
    );
  }

  const hasActions = access.canEdit;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <TotalCard
          icon={CircleCheck}
          iconClass="bg-success-100 text-success-600"
          label="Confirmados"
          value={totals.confirmed}
          caption={`de ${list.maxCapacity}`}
          active={filter === "CONFIRMED"}
          onClick={() => toggleFilter("CONFIRMED")}
        />
        <TotalCard
          icon={Clock}
          iconClass="bg-primary-100 text-primary-600"
          label="Pendientes"
          value={totals.pending}
          active={filter === "PENDING"}
          onClick={() => toggleFilter("PENDING")}
        />
        <TotalCard
          icon={CircleX}
          iconClass="bg-secondary-100 text-secondary-600"
          label="Declinados"
          value={totals.declined}
          active={filter === "DECLINED"}
          onClick={() => toggleFilter("DECLINED")}
        />
        <TotalCard
          icon={Mail}
          iconClass="bg-gradient-to-br from-primary-500 to-secondary-500 text-white"
          label="Sin enviar"
          value={totals.notSent}
          active={filter === "NOT_SENT"}
          onClick={() => toggleFilter("NOT_SENT")}
        />
      </div>

      {notice}

      <section className="flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200">
        <div className="space-y-3 border-b border-neutral-100 p-4">
          {(addButton || access.canSendInvitations || access.canSendCommunication) && (
            <div className="flex flex-wrap gap-2">
              {addButton}
              {access.canSendInvitations && (
                <Button asChild variant="outline">
                  <Link href={`/client/events/${eventId}/guests/invitations`}>
                    <Send className="size-4" />
                    Enviar invitaciones
                  </Link>
                </Button>
              )}
              {access.canSendCommunication && (
                <Button asChild variant="ghost">
                  <Link href={`/client/events/${eventId}/guests/communication`}>
                    <Mail className="size-4" />
                    Enviar comunicación
                  </Link>
                </Button>
              )}
            </div>
          )}
          <div className="grid gap-2 sm:grid-cols-[minmax(0,13rem)_1fr]">
            <label className="flex items-center gap-2 text-sm text-neutral-600">
              Estado:
              <Select
                value={filter ?? ALL}
                onValueChange={(value) => applyFilters({ filter: value === ALL ? undefined : (value as GuestFilter) })}
              >
                <SelectTrigger aria-label="Filtrar por estado" className="h-12 flex-1 rounded-lg md:h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL} className="min-h-10">
                    Todos
                  </SelectItem>
                  {(Object.keys(FILTER_LABELS) as GuestFilter[]).map((option) => (
                    <SelectItem key={option} value={option} className="min-h-10">
                      {FILTER_LABELS[option]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <label className="relative">
              <span className="sr-only">Buscar por nombre o descripción</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                placeholder="Buscar por nombre o descripción..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-12 w-full rounded-lg border border-neutral-300 bg-white pr-3 pl-9 text-sm text-neutral-900 outline-none transition-all hover:border-primary-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 md:h-10"
              />
            </label>
          </div>
        </div>

        <div className={cn("transition-opacity", isFiltering && "opacity-60")}>
          <table className="hidden w-full table-fixed text-sm lg:table">
            <thead className="bg-neutral-50">
              <tr className="border-b border-neutral-200 text-center text-xs text-neutral-500 [&>th]:px-3 [&>th]:py-3 [&>th]:font-medium [&>th:not(:last-child)]:border-r [&>th:not(:last-child)]:border-neutral-200 [&>th:first-child]:pl-4 [&>th:first-child]:text-left">
                <th>Nombre</th>
                <th className="w-56">Correo</th>
                <th className="hidden w-56 xl:table-cell">Descripción</th>
                <th className="w-44">Estado</th>
                <th className="w-28">Último envío</th>
                {hasActions && <th className="w-36">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {list.guests.map((guest) => (
                <tr
                  key={guest.id}
                  className="text-center transition-colors hover:bg-primary-50/50 [&>td]:px-3 [&>td]:py-3 [&>td:first-child]:pl-4 [&>td:first-child]:text-left"
                >
                  <td className="truncate font-medium text-neutral-900">
                    {guest.firstname} {guest.lastname}
                  </td>
                  <td className="truncate text-neutral-700">{guest.email ?? "(sin correo)"}</td>
                  <td className="hidden truncate text-neutral-700 xl:table-cell">{guest.description ?? "—"}</td>
                  <td>
                    <InvitationStatusBadge status={guest.status} byClient={guest.responseByClient} />
                  </td>
                  <td className="text-neutral-700 tabular-nums">{guest.lastSentAt ? formatDayMonth(guest.lastSentAt) : "—"}</td>
                  {hasActions && <td>{rowActions(guest, "center")}</td>}
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="divide-y divide-neutral-100 lg:hidden">
            {list.guests.map((guest) => (
              <li key={guest.id} className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-primary-50/50">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="truncate text-sm font-semibold text-neutral-900">
                    {guest.firstname} {guest.lastname}
                  </p>
                  <p className="truncate text-xs text-neutral-500">
                    {guest.email ?? "(sin correo)"}
                    {guest.description && ` · ${guest.description}`}
                  </p>
                  <p className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 tabular-nums">
                    <InvitationStatusBadge status={guest.status} byClient={guest.responseByClient} />
                    {guest.lastSentAt && formatDayMonth(guest.lastSentAt)}
                  </p>
                </div>
                {hasActions && rowActions(guest, "end")}
              </li>
            ))}
          </ul>
        </div>

        <p className="flex flex-wrap justify-between gap-2 border-t border-neutral-100 px-4 py-3 text-sm text-neutral-600">
          <span>
            Mostrando <span className="font-semibold text-neutral-900">{list.guests.length}</span> de{" "}
            <span className="font-semibold text-neutral-900">{list.total}</span> invitados
          </span>
          <span>
            Confirmados: <span className="font-semibold text-neutral-900">{totals.confirmed}</span> de {list.maxCapacity}{" "}
            (capacidad máxima)
          </span>
        </p>
      </section>

      <RemoveGuestDialog
        guest={guestToRemove}
        eventName={list.eventName}
        isPending={isRemoving}
        onConfirm={confirmRemoval}
        onClose={closeRemoval}
      />
      {guestToAnswer && (
        <RegisterResponseDialog
          key={guestToAnswer.id}
          guest={guestToAnswer}
          onClose={closeResponse}
          onCapacityReached={setCapacityReached}
        />
      )}
      <CapacityReachedDialog confirmed={capacityReached} onClose={closeCapacity} />
    </div>
  );
}
