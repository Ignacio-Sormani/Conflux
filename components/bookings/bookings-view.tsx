"use client";

import { useCallback, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarCheck, CalendarPlus, CreditCard, Eye, Plus, Search, Star, XCircle } from "lucide-react";
import { BOOKING_STATUS_LABELS, BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { CancelBookingDialog } from "@/components/bookings/cancel-booking-dialog";
import { ListEmptyState } from "@/components/list-empty-state";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ActionButton } from "@/components/work-screen/action-button";
import { FULL_HEIGHT_PAGE } from "@/components/work-screen/full-height";
import { formatArs } from "@/lib/currency";
import type { BookingListItem } from "@/lib/data/bookings";
import { formatDayMonth, formatSlotDateTime } from "@/lib/date-format";
import { BookingStatus } from "@/lib/enums";
import { cn } from "@/lib/utils";

const ALL = "all";
// The same filter bar as the other lists, with the only filter in its fixed column.
const FILTER_BAR = "grid gap-2 border-b border-neutral-100 p-4 sm:grid-cols-[minmax(0,13rem)]";

function RowActions({
  booking,
  onCancel,
  align = "end",
}: {
  booking: BookingListItem;
  onCancel: () => void;
  align?: "center" | "end";
}) {
  const router = useRouter();
  return (
    <span className={cn("flex gap-1", align === "center" ? "justify-center" : "justify-end")}>
      {booking.canPay && (
        <ActionButton
          label="Pagar"
          ariaLabel={`Pagar la reserva en ${booking.spaceName}`}
          icon={CreditCard}
          tone="success"
          onClick={() => router.push(`/client/bookings/${booking.id}/payment`)}
        />
      )}
      {booking.canLinkEvent && (
        <ActionButton
          label="Vincular evento"
          ariaLabel={`Vincular un evento a la reserva en ${booking.spaceName}`}
          icon={CalendarPlus}
          tone="secondary"
          onClick={() => router.push(`/client/bookings/${booking.id}/link-event`)}
        />
      )}
      {booking.canRate && (
        <ActionButton
          label="Calificar"
          ariaLabel={`Calificar ${booking.spaceName}`}
          icon={Star}
          tone="secondary"
          onClick={() => router.push(`/client/bookings/${booking.id}/rate`)}
        />
      )}
      <ActionButton
        label="Ver detalle"
        ariaLabel={`Ver el detalle de la reserva en ${booking.spaceName}`}
        icon={Eye}
        tone="primary"
        onClick={() => router.push(`/client/bookings/${booking.id}`)}
      />
      {booking.canCancel && (
        <ActionButton label="Cancelar" ariaLabel={`Cancelar la reserva en ${booking.spaceName}`} icon={XCircle} tone="error" onClick={onCancel} />
      )}
    </span>
  );
}

interface BookingsViewProps {
  bookings: BookingListItem[];
  status?: BookingStatus;
}

// CU-002-001, prototypes P-001 and P-001v: the client's bookings in every status.
export function BookingsView({ bookings, status }: BookingsViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isFiltering, startFiltering] = useTransition();
  const [bookingToCancel, setBookingToCancel] = useState<string | null>(null);
  const closeCancel = useCallback(() => setBookingToCancel(null), []);

  function filter(value: string) {
    startFiltering(() => router.replace(value === ALL ? pathname : `${pathname}?status=${value}`, { scroll: false }));
  }

  const header = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Mis Reservas</h1>
      {(bookings.length > 0 || status) && (
        <Button asChild variant="gradient" className="w-full sm:w-auto">
          <Link href="/explore">
            <Plus className="size-4" />
            Nueva reserva
          </Link>
        </Button>
      )}
    </div>
  );

  const statusFilter = (
    <Select value={status ?? ALL} onValueChange={filter}>
      <SelectTrigger aria-label="Filtrar por estado" className="h-12 rounded-lg md:h-10">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL} className="min-h-10">
          Todos los estados
        </SelectItem>
        {Object.values(BookingStatus).map((option) => (
          <SelectItem key={option} value={option} className="min-h-10">
            {BOOKING_STATUS_LABELS[option]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  if (bookings.length === 0 && !status) {
    return (
      <div className="flex flex-col gap-5">
        {header}
        <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200">
          <div className={FILTER_BAR}>{statusFilter}</div>
          <div className="p-4">
            <ListEmptyState
              icon={CalendarCheck}
              title="No hay reservas registradas."
              action={{ label: "Explorar espacios", icon: Search, href: "/explore" }}
            />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={FULL_HEIGHT_PAGE}>
      {header}

      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200">
        <div className={FILTER_BAR}>{statusFilter}</div>

        <div className={cn("flex-1 transition-opacity", isFiltering && "opacity-60")}>
          <table className="hidden w-full table-fixed text-sm lg:table">
            <thead className="bg-neutral-50">
              <tr className="border-b border-neutral-200 text-center text-xs text-neutral-500 [&>th]:px-3 [&>th]:py-3 [&>th]:font-medium [&>th:not(:last-child)]:border-r [&>th:not(:last-child)]:border-neutral-200 [&>th:first-child]:pl-4 [&>th:first-child]:text-left">
                <th className="w-44">Estado</th>
                <th className="!text-left">Espacio</th>
                <th className="w-28">Creación</th>
                <th className="w-36">Fecha reserva</th>
                <th className="w-36">Monto</th>
                <th className="w-48">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {bookings.map((booking) => (
                <tr
                  key={booking.id}
                  className="text-center transition-colors hover:bg-primary-50/50 [&>td]:px-3 [&>td]:py-3 [&>td:first-child]:pl-4 [&>td:first-child]:text-left"
                >
                  <td>
                    <BookingStatusBadge status={booking.status} />
                  </td>
                  <td className="truncate text-left font-medium text-neutral-900">{booking.spaceName}</td>
                  <td className="text-neutral-700 tabular-nums">{formatDayMonth(booking.createdAt)}</td>
                  <td className="text-neutral-700 tabular-nums">{formatSlotDateTime(booking.startsAt)}</td>
                  <td className="font-semibold text-neutral-900 tabular-nums">{formatArs(booking.totalAmount)}</td>
                  <td>
                    <RowActions booking={booking} onCancel={() => setBookingToCancel(booking.id)} align="center" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="divide-y divide-neutral-100 lg:hidden">
            {bookings.map((booking) => (
              <li key={booking.id} className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-primary-50/50">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="truncate text-sm font-semibold text-neutral-900">{booking.spaceName}</p>
                  <p className="text-xs text-neutral-500 tabular-nums">
                    {formatSlotDateTime(booking.startsAt)} · {formatArs(booking.totalAmount)}
                  </p>
                  <BookingStatusBadge status={booking.status} />
                </div>
                <RowActions booking={booking} onCancel={() => setBookingToCancel(booking.id)} />
              </li>
            ))}
          </ul>
        </div>

        <p className="border-t border-neutral-100 px-4 py-3 text-sm text-neutral-600">
          Mostrando <span className="font-semibold text-neutral-900">{bookings.length}</span> reservas
        </p>
      </section>

      <CancelBookingDialog bookingId={bookingToCancel} onClose={closeCancel} />
    </div>
  );
}
