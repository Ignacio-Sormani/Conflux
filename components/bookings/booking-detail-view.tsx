"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ChevronLeft, CreditCard, ShieldCheck } from "lucide-react";
import { BookingBreakdown } from "@/components/bookings/booking-breakdown";
import { BookingSpaceSummary } from "@/components/bookings/booking-space-summary";
import { BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { CancelBookingDialog } from "@/components/bookings/cancel-booking-dialog";
import { Button } from "@/components/ui/button";
import { formatArs } from "@/lib/currency";
import type { BookingDetail } from "@/lib/data/bookings";
import { formatNumericDate } from "@/lib/date-format";
import { cn } from "@/lib/utils";

const SECTION_TITLE = "font-heading text-xs font-bold tracking-[0.14em] text-neutral-500 uppercase";

// CU-002-005, prototype P-005, with the look of the booking flow.
export function BookingDetailView({ booking }: { booking: BookingDetail }) {
  const [cancelling, setCancelling] = useState<string | null>(null);
  const closeCancel = useCallback(() => setCancelling(null), []);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link
        href="/client/bookings"
        className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-neutral-500 hover:text-primary-700"
      >
        <ChevronLeft className="size-4" />
        Volver a Mis Reservas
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
          <h2 className={cn(SECTION_TITLE, "px-3")}>Resumen de pago</h2>
          <BookingBreakdown breakdown={booking.breakdown} totalLabel="TOTAL" className="mt-2" />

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

          {booking.canWithdraw && booking.withdrawalDeadline && (
            <p className="mt-4 flex items-start gap-2 rounded-lg bg-primary-50 p-3 text-xs text-primary-900 ring-1 ring-primary-200">
              <ShieldCheck className="size-4 shrink-0 text-primary-600" />
              <span>
                Podés arrepentirte sin costo hasta el{" "}
                <span className="font-semibold">{formatNumericDate(booking.withdrawalDeadline)}</span> (10 días desde el
                pago), con reintegro del total.
              </span>
            </p>
          )}

          {(booking.canPay || booking.canLinkEvent || booking.canRate || booking.canCancel) && (
            <div className="mt-4 flex flex-col gap-2">
              {booking.canPay && (
                <Button asChild variant="gradient" size="lg" className="w-full">
                  <Link href={`/client/bookings/${booking.id}/payment`}>Pagar</Link>
                </Button>
              )}
              {booking.canLinkEvent && (
                <Button asChild variant="gradient" size="lg" className="w-full">
                  <Link href={`/client/bookings/${booking.id}/link-event`}>Vincular evento</Link>
                </Button>
              )}
              {booking.canRate && (
                <Button asChild variant="gradient" size="lg" className="w-full">
                  <Link href={`/client/bookings/${booking.id}/rate`}>Calificar espacio</Link>
                </Button>
              )}
              {booking.canCancel && (
                <Button
                  type="button"
                  variant="ghost"
                  className="h-auto min-h-12 w-full whitespace-normal md:min-h-10"
                  onClick={() => setCancelling(booking.id)}
                >
                  {booking.canWithdraw ? "Cancelar reserva (botón de arrepentimiento)" : "Cancelar reserva"}
                </Button>
              )}
            </div>
          )}
        </aside>
      </div>

      <CancelBookingDialog bookingId={cancelling} onClose={closeCancel} />
    </div>
  );
}
