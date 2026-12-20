import Link from "next/link";
import { ChevronLeft, CreditCard, Mail, Phone, UserRound } from "lucide-react";
import { BookingSpaceSummary } from "@/components/bookings/booking-space-summary";
import { BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { formatArs } from "@/lib/currency";
import type { ReceivedBookingDetail } from "@/lib/data/received-bookings";
import { cn } from "@/lib/utils";

const SECTION_TITLE = "font-heading text-xs font-bold tracking-[0.14em] text-neutral-500 uppercase";

// A booking of the administration, with the look of the client's booking detail and no actions.
export function ReceivedBookingDetailView({ booking }: { booking: ReceivedBookingDetail }) {
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link
        href="/admin/bookings"
        className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-neutral-500 hover:text-primary-700"
      >
        <ChevronLeft className="size-4" />
        Volver a Reservas
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Detalle de Reserva</h1>
        <BookingStatusBadge status={booking.status} />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <section className="space-y-3">
            <h2 className={SECTION_TITLE}>Espacio y slot</h2>
            <BookingSpaceSummary space={booking.space} slot={booking.slot} />
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
            <h2 className={SECTION_TITLE}>Cliente</h2>
            <div className="mt-3 flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-600">
                <UserRound className="size-5" />
              </span>
              <div className="min-w-0 space-y-1 text-sm">
                <p className="font-semibold text-neutral-900">{booking.client.name}</p>
                <a
                  href={`mailto:${booking.client.email}`}
                  className="flex min-h-8 items-center gap-1.5 break-all text-neutral-600 hover:text-primary-700"
                >
                  <Mail className="size-4 shrink-0 text-primary-500" />
                  {booking.client.email}
                </a>
                {booking.client.phone && (
                  <a
                    href={`tel:${booking.client.phone}`}
                    className="flex min-h-8 items-center gap-1.5 text-neutral-600 tabular-nums hover:text-primary-700"
                  >
                    <Phone className="size-4 shrink-0 text-primary-500" />
                    {booking.client.phone}
                  </a>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
            <h2 className={SECTION_TITLE}>Servicios contratados</h2>
            <table className="mt-3 w-full text-sm">
              <thead className="border-b border-neutral-200 text-left text-xs text-neutral-500">
                <tr>
                  <th className="pb-2 font-medium">Servicio</th>
                  <th className="pb-2 text-right font-medium">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {booking.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 text-neutral-900">{item.name}</td>
                    <td className="py-2.5 text-right text-neutral-900 tabular-nums">{formatArs(item.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <aside className="rounded-2xl bg-white p-5 shadow-lg ring-1 shadow-brand-night/5 ring-neutral-200 lg:sticky lg:top-6">
          <h2 className={cn(SECTION_TITLE, "px-3")}>Monto</h2>
          <dl className="mt-2 divide-y divide-neutral-100 text-sm">
            <div className="flex items-start justify-between gap-4 px-3 py-2.5">
              <dt className="text-neutral-600">Total pagado por el cliente</dt>
              <dd className="shrink-0 text-right text-neutral-900 tabular-nums">{formatArs(booking.totalAmount)}</dd>
            </div>
            <div className="flex items-start justify-between gap-4 px-3 py-2.5">
              <dt className="text-neutral-600">Cargo por servicio de Conflux</dt>
              <dd className="shrink-0 text-right text-neutral-900 tabular-nums">- {formatArs(booking.commission)}</dd>
            </div>
          </dl>
          <div className="mt-1 flex items-baseline justify-between gap-4 rounded-xl bg-gradient-to-r from-primary-50 to-secondary-50 px-3 py-3">
            <span className="font-heading font-bold text-neutral-900">Recibe la administración</span>
            <span className="font-heading text-xl font-bold text-neutral-900 tabular-nums">{formatArs(booking.received)}</span>
          </div>

          {booking.payment && (
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-success-50 p-3 ring-1 ring-success-200">
              <CreditCard className="size-4 shrink-0 text-success-600" />
              <dl className="min-w-0 space-y-2 text-sm">
                <div>
                  <dt className="text-xs text-neutral-500">Método de pago</dt>
                  <dd className="font-medium text-neutral-900">{booking.payment.method}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Comprobante</dt>
                  <dd className="font-medium break-all text-neutral-900 tabular-nums">{booking.payment.reference}</dd>
                </div>
              </dl>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
