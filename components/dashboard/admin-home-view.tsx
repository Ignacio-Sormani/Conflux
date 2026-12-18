import Link from "next/link";
import { ArrowRight, BellRing, CalendarCheck, CalendarDays, Eye, Wallet } from "lucide-react";
import { OccupancyCalendar } from "@/components/dashboard/occupancy-calendar";
import { RatingBadge } from "@/components/spaces/rating-badge";
import { SpaceImageView } from "@/components/spaces/space-image";
import { formatArs } from "@/lib/currency";
import type { AdministrationHome } from "@/lib/data/dashboards";
import { formatDay, formatShortDay, formatTimeRange, localDayKey, todayDayKey } from "@/lib/date-format";
import { cn } from "@/lib/utils";

const CARD = "rounded-2xl bg-white p-5 ring-1 ring-neutral-200";
const COUNTER = "rounded-2xl bg-white p-4 ring-1 ring-neutral-200";

// The administration's home, as its mockup: the last paid booking, the upcoming
// bookings and what the administration receives for them, and the calendar.
export function AdminHomeView({ home }: { home: AdministrationHome }) {
  const { newBooking } = home;
  const highlightDay = newBooking && localDayKey(newBooking.startsAt);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-neutral-500">{home.administrationName}</p>
        <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Hola, {home.firstname}</h1>
      </div>

      {newBooking && (
        <section aria-label="Nueva reserva" className="relative overflow-hidden rounded-2xl bg-brand-navy p-5 sm:p-6">
          <div className="brand-glow absolute -top-16 -right-10 size-72" />
          <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 shadow-lg shadow-secondary-500/30">
                <BellRing className="size-6 text-white" />
              </div>
              <div>
                <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-primary-300 uppercase">
                  Nueva reserva
                  <span className="rounded-full bg-success-500/20 px-2 py-0.5 text-[10px] tracking-normal text-success-200 ring-1 ring-success-400/40">
                    Pagada
                  </span>
                </p>
                <p className="mt-1 font-heading text-lg font-semibold text-white sm:text-xl">
                  {newBooking.clientName} reservó {newBooking.spaceName}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-300">
                  <CalendarDays className="size-4 text-primary-300" />
                  {formatDay(newBooking.startsAt)}, {formatTimeRange(newBooking.startsAt, newBooking.endsAt)}
                </p>
              </div>
            </div>
            <div className="flex items-end justify-between gap-6 md:flex-col md:items-end">
              <div className="md:text-right">
                <p className="text-xs text-neutral-400">Recibís</p>
                <p className="font-heading text-2xl font-bold text-white tabular-nums">{formatArs(newBooking.received)}</p>
              </div>
              {/* //! Link to the booking detail once the administration's bookings page exists */}
              <span
                aria-disabled="true"
                className="inline-flex min-h-10 cursor-not-allowed items-center gap-1.5 rounded-lg bg-white/10 px-3 text-sm font-medium text-white/60 ring-1 ring-white/15"
              >
                Ver la reserva
                <ArrowRight className="size-4" />
              </span>
            </div>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className={COUNTER}>
          <p className="flex items-center gap-2 text-xs font-medium text-neutral-500">
            <CalendarCheck className="size-4 text-primary-500" />
            Próximas reservas
          </p>
          <p className="mt-2 font-heading text-2xl font-bold text-neutral-900 tabular-nums">{home.upcoming.length}</p>
          <p className="text-xs text-neutral-500">confirmadas y pagadas</p>
        </div>
        <div className={COUNTER}>
          <p className="flex items-center gap-2 text-xs font-medium text-neutral-500">
            <Wallet className="size-4 text-primary-500" />
            Ingresos de próximas reservas
          </p>
          <p className="mt-2 font-heading text-2xl font-bold text-neutral-900 tabular-nums">
            {formatArs(home.upcomingReceived)}
          </p>
          <p className="text-xs text-neutral-500">precio completo de tus espacios</p>
        </div>
        <div className={COUNTER}>
          <p className="flex items-center gap-2 text-xs font-medium text-neutral-500">
            <CalendarDays className="size-4 text-primary-500" />
            Horarios reservados
          </p>
          <p className="mt-2 font-heading text-2xl font-bold text-neutral-900 tabular-nums">
            {home.reservedSlots} <span className="text-base font-semibold text-neutral-400">de {home.totalSlots}</span>
          </p>
          <p className="text-xs text-neutral-500">cargados en tus espacios</p>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <section className={CARD}>
          <h2 className="font-heading text-base font-semibold text-neutral-900">Ocupación del calendario</h2>
          <div className="mt-4">
            <OccupancyCalendar
              spaces={home.calendar}
              initialMonth={(highlightDay ?? todayDayKey()).slice(0, 7)}
              highlightDay={highlightDay}
            />
          </div>
        </section>

        <div className="space-y-6">
          <section className={CARD}>
            <h2 className="font-heading text-base font-semibold text-neutral-900">Tus espacios</h2>
            <ul className="mt-4 space-y-3">
              {home.spaces.map((space) => (
                <li key={space.id} className="flex gap-3">
                  <SpaceImageView image={space.cover} alt={space.name} className="size-16 shrink-0 overflow-hidden rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
                      <span className="truncate">{space.name}</span>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          space.isActive ? "bg-success-100 text-success-700" : "bg-neutral-100 text-neutral-600"
                        )}
                      >
                        {space.isActive ? "Activo" : "Inactivo"}
                      </span>
                    </p>
                    <RatingBadge
                      average={space.ratingAverage}
                      count={space.ratingCount}
                      className="mt-0.5 text-xs [&_svg]:size-3.5"
                    />
                    {space.isPublished && (
                      <Link
                        href={`/explore/${space.id}`}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary-700 hover:text-primary-800"
                      >
                        <Eye className="size-3.5" />
                        Ver la ficha pública
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className={CARD}>
            <h2 className="font-heading text-base font-semibold text-neutral-900">Próximas reservas</h2>
            <ul className="mt-3 divide-y divide-neutral-100">
              {home.upcoming.map((booking) => (
                <li key={booking.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm font-medium text-neutral-900">
                      <span className="truncate">{booking.clientName}</span>
                      {booking.id === newBooking?.id && (
                        <span className="shrink-0 rounded-full bg-secondary-100 px-2 py-0.5 text-[10px] font-semibold text-secondary-700">
                          Nueva
                        </span>
                      )}
                    </p>
                    {/* Only the weekday is capitalized; the space name keeps its own casing */}
                    <p className="text-xs text-neutral-500">
                      <span className="capitalize">{formatShortDay(booking.startsAt)}</span> · {booking.spaceName}
                    </p>
                  </div>
                  <p className="shrink-0 text-right text-sm font-semibold text-neutral-900 tabular-nums">
                    {formatArs(booking.received)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
