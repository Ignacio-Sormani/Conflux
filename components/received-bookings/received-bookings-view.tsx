"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CalendarCheck, Eye, Search } from "lucide-react";
import { BOOKING_STATUS_LABELS, BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { ListEmptyState } from "@/components/list-empty-state";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ActionButton } from "@/components/work-screen/action-button";
import { FULL_HEIGHT_PAGE } from "@/components/work-screen/full-height";
import { ListFooter } from "@/components/work-screen/list-footer";
import { formatArs } from "@/lib/currency";
import type { ReceivedBookingFilters, ReceivedBookingListItem } from "@/lib/data/received-bookings";
import { formatSlotDateTime } from "@/lib/date-format";
import { BookingStatus } from "@/lib/enums";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;
const ALL = "all";
const SEARCH_DELAY_MS = 300;
const FILTER_BAR =
  "grid gap-2 border-b border-neutral-100 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_minmax(0,13rem)_minmax(0,13rem)]";

interface ReceivedBookingsViewProps {
  bookings: ReceivedBookingListItem[];
  spaces: { id: string; name: string }[];
  filters: ReceivedBookingFilters;
}

function ViewAction({ booking }: { booking: ReceivedBookingListItem }) {
  const router = useRouter();
  return (
    <ActionButton
      label="Ver detalle"
      ariaLabel={`Ver el detalle de la reserva de ${booking.clientName} en ${booking.spaceName}`}
      icon={Eye}
      tone="primary"
      onClick={() => router.push(`/admin/bookings/${booking.id}`)}
    />
  );
}

// The bookings of the spaces of the administration, read only.
export function ReceivedBookingsView({ bookings, spaces, filters }: ReceivedBookingsViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isFiltering, startFiltering] = useTransition();
  const [search, setSearch] = useState(filters.clientName ?? "");
  const [page, setPage] = useState(0);

  // The filters live in the address, so the server applies them.
  function applyFilters(next: ReceivedBookingFilters) {
    const merged = { ...filters, ...next };
    const searchParams = new URLSearchParams();
    if (merged.clientName) searchParams.set("clientName", merged.clientName);
    if (merged.space) searchParams.set("space", merged.space);
    if (merged.status) searchParams.set("status", merged.status);
    setPage(0);
    startFiltering(() => router.replace(searchParams.size ? `${pathname}?${searchParams}` : pathname, { scroll: false }));
  }

  // The name filter waits until the user stops typing.
  useEffect(() => {
    if (search.trim() === (filters.clientName ?? "")) return;
    const timer = setTimeout(() => applyFilters({ clientName: search.trim() || undefined }), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the typed text restarts the wait
  }, [search]);

  const pageCount = Math.max(1, Math.ceil(bookings.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = bookings.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const hasFilters = Boolean(filters.clientName || filters.space || filters.status);

  const header = <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Reservas</h1>;

  const filterBar = (
    <div className={FILTER_BAR}>
      <label className="relative sm:col-span-2 lg:col-span-1">
        <span className="sr-only">Buscar por cliente</span>
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
        <input
          type="search"
          placeholder="Buscar por cliente..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-12 w-full rounded-lg border border-neutral-300 bg-white pr-3 pl-9 text-sm text-neutral-900 outline-none transition-all hover:border-primary-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 md:h-10"
        />
      </label>
      <Select value={filters.space ?? ALL} onValueChange={(value) => applyFilters({ space: value === ALL ? undefined : value })}>
        <SelectTrigger aria-label="Filtrar por espacio" className="h-12 rounded-lg md:h-10">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL} className="min-h-10">
            Todos los espacios
          </SelectItem>
          {spaces.map((space) => (
            <SelectItem key={space.id} value={space.id} className="min-h-10">
              {space.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={filters.status ?? ALL}
        onValueChange={(value) => applyFilters({ status: value === ALL ? undefined : (value as BookingStatus) })}
      >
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
    </div>
  );

  if (bookings.length === 0 && !hasFilters) {
    return (
      <div className="flex flex-col gap-5">
        {header}
        <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200">
          {filterBar}
          <div className="p-4">
            <ListEmptyState icon={CalendarCheck} title="No hay reservas registradas." />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={FULL_HEIGHT_PAGE}>
      {header}

      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200">
        {filterBar}

        <div className={cn("flex-1 transition-opacity", isFiltering && "opacity-60")}>
          <table className="hidden w-full table-fixed text-sm lg:table">
            <thead className="bg-neutral-50">
              <tr className="border-b border-neutral-200 text-center text-xs text-neutral-500 [&>th]:px-3 [&>th]:py-3 [&>th]:font-medium [&>th:not(:last-child)]:border-r [&>th:not(:last-child)]:border-neutral-200 [&>th:first-child]:pl-4 [&>th:first-child]:text-left">
                <th>Cliente</th>
                <th className="w-56">Espacio</th>
                <th className="w-36">Fecha reserva</th>
                <th className="w-36">Recibe</th>
                <th className="w-44">Estado</th>
                <th className="w-28">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {visible.map((booking) => (
                <tr
                  key={booking.id}
                  className="text-center transition-colors hover:bg-primary-50/50 [&>td]:px-3 [&>td]:py-3 [&>td:first-child]:pl-4 [&>td:first-child]:text-left"
                >
                  <td className="truncate font-medium text-neutral-900">{booking.clientName}</td>
                  <td className="truncate text-neutral-700">{booking.spaceName}</td>
                  <td className="text-neutral-700 tabular-nums">{formatSlotDateTime(booking.startsAt)}</td>
                  <td className="font-semibold text-neutral-900 tabular-nums">{formatArs(booking.received)}</td>
                  <td>
                    <BookingStatusBadge status={booking.status} />
                  </td>
                  <td>
                    <span className="flex justify-center">
                      <ViewAction booking={booking} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="divide-y divide-neutral-100 lg:hidden">
            {visible.map((booking) => (
              <li key={booking.id} className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-primary-50/50">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="truncate text-sm font-semibold text-neutral-900">{booking.clientName}</p>
                  <p className="truncate text-xs text-neutral-500 tabular-nums">
                    {booking.spaceName} · {formatSlotDateTime(booking.startsAt)} · {formatArs(booking.received)}
                  </p>
                  <BookingStatusBadge status={booking.status} />
                </div>
                <ViewAction booking={booking} />
              </li>
            ))}
          </ul>
        </div>

        <ListFooter
          shown={visible.length}
          total={bookings.length}
          noun="reservas"
          page={currentPage}
          pageCount={pageCount}
          onPageChange={setPage}
        />
      </section>
    </div>
  );
}
