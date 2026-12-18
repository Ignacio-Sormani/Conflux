"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Info,
  Lock,
  Mail,
  MailCheck,
  MailX,
  MessageSquareReply,
  Pencil,
  Search,
  Send,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { INVITATION_STATUS_LABELS, InvitationStatusBadge } from "@/components/events/invitation-status-badge";
import { CapacityReachedDialog, RegisterResponseDialog } from "@/components/events/register-response-dialog";
import { RemoveGuestDialog, type RemovalTarget } from "@/components/events/remove-guest-dialog";
import { ListEmptyState } from "@/components/list-empty-state";
import { Button } from "@/components/ui/button";
import { getGuestToAnswer, prepareGuestRemoval, removeGuest, type GuestToAnswer } from "@/lib/actions/guests";
import type { GuestFilter, GuestList, GuestListItem } from "@/lib/data/guests";
import { formatShortDay } from "@/lib/date-format";
import { InvitationStatus } from "@/lib/enums";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;
const SEARCH_DELAY_MS = 300;

// The statuses a client works with before the event, in the order of the mockup.
const FILTER_STATUSES: GuestFilter[] = [
  InvitationStatus.NOT_SENT,
  InvitationStatus.PENDING,
  InvitationStatus.CONFIRMED,
  InvitationStatus.DECLINED,
];

const FIELD =
  "h-12 rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 md:h-10";

interface GuestsViewProps {
  eventId: string;
  list: GuestList;
  filter?: GuestFilter;
  text?: string;
}

function fullName(guest: GuestListItem) {
  return `${guest.firstname} ${guest.lastname}`;
}

function EmailCell({ guest }: { guest: GuestListItem }) {
  if (!guest.email) {
    return (
      <span className="flex items-center gap-1.5 text-neutral-400">
        <MailX className="size-3.5" />
        Sin correo
      </span>
    );
  }
  return <span className="block truncate text-neutral-700">{guest.email}</span>;
}

function LastSentCell({ guest }: { guest: GuestListItem }) {
  if (!guest.lastSentAt) return <span className="text-neutral-400">—</span>;
  return (
    <span className="flex items-center gap-1 whitespace-nowrap text-neutral-700">
      <MailCheck className="size-3.5 shrink-0 text-primary-500" />
      {formatShortDay(guest.lastSentAt)}
    </span>
  );
}

export function GuestsView({ eventId, list, filter, text }: GuestsViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { access, totals } = list;
  const [isFiltering, startFiltering] = useTransition();
  const [isRemoving, startRemoving] = useTransition();
  const [search, setSearch] = useState(text ?? "");
  const [page, setPage] = useState(0);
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
    setPage(0);
    startFiltering(() => router.replace(searchParams.size ? `${pathname}?${searchParams}` : pathname, { scroll: false }));
  }

  // The search waits until the user stops typing.
  useEffect(() => {
    if (search.trim() === (text ?? "")) return;
    const timer = setTimeout(() => applyFilters({ text: search.trim() || undefined }), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the typed text restarts the wait
  }, [search]);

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

  const pageCount = Math.max(1, Math.ceil(list.guests.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = list.guests.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const progress = Math.min(100, Math.round((totals.confirmed / list.maxCapacity) * 100));

  function rowActions(guest: GuestListItem) {
    const name = fullName(guest);
    const actions = [
      {
        label: `Editar a ${name}`,
        title: "Editar",
        icon: Pencil,
        show: access.canEdit,
        onClick: () => router.push(`/client/events/${eventId}/guests/${guest.id}/edit`),
        pending: false,
      },
      {
        label: `Registrar la respuesta de ${name}`,
        title: "Registrar respuesta",
        icon: MessageSquareReply,
        show: guest.canRegisterResponse,
        onClick: () => askResponse(guest.id),
        pending: isOpeningResponse,
      },
      {
        label: `Quitar a ${name}`,
        title: "Quitar",
        icon: Trash2,
        show: access.canRemove,
        onClick: () => askRemoval(guest),
        pending: isRemoving && guestToRemove === null,
      },
    ].filter((action) => action.show);

    return (
      <span className="flex justify-end gap-1">
        {actions.map(({ label, title, icon: Icon, onClick, pending }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            title={title}
            disabled={pending}
            onClick={onClick}
            className="flex size-10 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-50 md:size-8"
          >
            <Icon className="size-4" />
          </button>
        ))}
      </span>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2 rounded-xl bg-white px-4 py-2.5 ring-1 ring-neutral-200 sm:col-span-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xs font-medium text-neutral-500">Confirmados</p>
            <p className="font-heading text-xl font-bold text-neutral-900 tabular-nums">
              {totals.confirmed}
              <span className="text-sm font-semibold text-neutral-400"> de {list.maxCapacity}</span>
            </p>
          </div>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
            <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-secondary-500" style={{ width: `${progress}%` }} />
          </div>
        </div>
        {[
          { status: InvitationStatus.PENDING, label: "Pendientes", value: totals.pending },
          { status: InvitationStatus.DECLINED, label: "Declinados", value: totals.declined },
          { status: InvitationStatus.NOT_SENT, label: "Sin enviar", value: totals.notSent },
        ].map(({ status, label, value }) => (
          <button
            key={status}
            type="button"
            onClick={() => applyFilters({ filter: filter === status ? undefined : (status as GuestFilter) })}
            aria-pressed={filter === status}
            className={cn(
              "flex items-center justify-between gap-2 rounded-xl bg-white px-4 py-2.5 text-left ring-1 transition",
              filter === status ? "ring-2 ring-primary-500" : "ring-neutral-200 hover:ring-primary-300"
            )}
          >
            <p className="text-xs font-medium text-neutral-500">{label}</p>
            <p className="font-heading text-xl font-bold text-neutral-900 tabular-nums">{value}</p>
          </button>
        ))}
      </div>

      {notice}

      <section className="flex flex-1 flex-col rounded-2xl bg-white ring-1 ring-neutral-200">
        <div className="space-y-3 border-b border-neutral-100 p-4">
          {(access.canAdd || access.canSendInvitations || access.canSendCommunication) && (
            <div className="flex flex-wrap gap-2">
              {access.canAdd && (
                <Button asChild variant="gradient" size="sm">
                  <Link href={`/client/events/${eventId}/guests/new`}>
                    <UserPlus className="size-4" />
                    Agregar invitado
                  </Link>
                </Button>
              )}
              {access.canSendInvitations && (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/client/events/${eventId}/guests/invitations`}>
                    <Send className="size-4" />
                    Enviar invitaciones
                  </Link>
                </Button>
              )}
              {access.canSendCommunication && (
                <Button asChild variant="ghost" size="sm">
                  <Link href={`/client/events/${eventId}/guests/communication`}>
                    <Mail className="size-4" />
                    Enviar comunicación
                  </Link>
                </Button>
              )}
            </div>
          )}
          <div className="grid gap-2 sm:grid-cols-[minmax(0,12rem)_1fr]">
            <select
              aria-label="Filtrar por estado"
              value={filter ?? ""}
              onChange={(event) => applyFilters({ filter: (event.target.value || undefined) as GuestFilter | undefined })}
              className={FIELD}
            >
              <option value="">Todos los estados</option>
              {FILTER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {INVITATION_STATUS_LABELS[status as InvitationStatus]}
                </option>
              ))}
            </select>
            <label className="relative">
              <span className="sr-only">Buscar por nombre o descripción</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                placeholder="Buscar por nombre o descripción..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className={cn(FIELD, "w-full pl-9")}
              />
            </label>
          </div>
        </div>

        <div className={cn("flex-1 transition-opacity", isFiltering && "opacity-60")}>
          {visible.length === 0 ? (
            <div className="p-4">
              <ListEmptyState
                icon={Users}
                title="No hay invitados con esos filtros"
                description="Probá con otro estado u otra búsqueda."
                onClearFilters={() => {
                  setSearch("");
                  applyFilters({ filter: undefined, text: undefined });
                }}
              />
            </div>
          ) : (
            <>
              <table className="hidden w-full table-fixed text-sm md:table">
                <thead>
                  <tr className="border-b border-neutral-100 text-left text-xs text-neutral-500">
                    <th className="w-[20%] py-3 pl-4 font-medium">Nombre</th>
                    <th className="w-[20%] py-3 font-medium">Descripción</th>
                    <th className="py-3 font-medium">Correo</th>
                    <th className="w-[17%] py-3 font-medium">Estado</th>
                    <th className="w-28 py-3 font-medium">Último envío</th>
                    <th className="w-32 py-3 pr-4 text-right font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {visible.map((guest) => (
                    <tr key={guest.id}>
                      <td className="truncate py-2.5 pr-3 pl-4 font-medium text-neutral-900">{fullName(guest)}</td>
                      <td className="truncate py-2.5 pr-3 text-neutral-700">
                        {guest.description ?? <span className="text-neutral-400">—</span>}
                      </td>
                      <td className="py-2.5 pr-3">
                        <EmailCell guest={guest} />
                      </td>
                      <td className="py-2.5 pr-3">
                        <InvitationStatusBadge status={guest.status} byClient={guest.responseByClient} />
                      </td>
                      <td className="py-2.5 pr-3">
                        <LastSentCell guest={guest} />
                      </td>
                      <td className="py-2.5 pr-4">{rowActions(guest)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <ul className="divide-y divide-neutral-100 md:hidden">
                {visible.map((guest) => (
                  <li key={guest.id} className="p-4">
                    <div className="min-w-0 space-y-1.5 text-sm">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-neutral-900">{fullName(guest)}</p>
                        <InvitationStatusBadge status={guest.status} byClient={guest.responseByClient} />
                      </div>
                      {guest.description && <p className="text-xs text-neutral-500">{guest.description}</p>}
                      <EmailCell guest={guest} />
                      {guest.lastSentAt && (
                        <p className="flex items-center gap-1 text-xs text-neutral-500">
                          <MailCheck className="size-3.5 text-primary-500" />
                          Último envío: {formatShortDay(guest.lastSentAt)}
                        </p>
                      )}
                      {rowActions(guest)}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-neutral-100 p-4 text-sm text-neutral-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Mostrando {visible.length} de {list.guests.length} invitados ·{" "}
            <span className="font-semibold text-neutral-900">
              Confirmados: {totals.confirmed} de {list.maxCapacity}
            </span>{" "}
            (capacidad máxima)
          </p>
          <div className="flex items-center gap-1 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 0}
              aria-label="Página anterior"
              className="flex size-10 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 disabled:opacity-30"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="tabular-nums">
              {currentPage + 1} / {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage >= pageCount - 1}
              aria-label="Página siguiente"
              className="flex size-10 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 disabled:opacity-30"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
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
