"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BookingBreakdown } from "@/components/bookings/booking-breakdown";
import { BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { CancelBookingDialog } from "@/components/bookings/cancel-booking-dialog";
import { Button } from "@/components/ui/button";
import { formatArs } from "@/lib/currency";
import type { BookingDetail } from "@/lib/data/bookings";
import { formatNumericDate, formatTimeRange, formatWeekdayDate } from "@/lib/date-format";

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
      <h2 className="font-heading text-xs font-bold tracking-[0.14em] text-neutral-500 uppercase">{title}</h2>
      <div className="mt-3 text-sm text-neutral-700">{children}</div>
    </section>
  );
}

// CU-002-005, prototype P-005: the booking with its stored amounts and the actions of its status.
export function BookingDetailView({ booking }: { booking: BookingDetail }) {
  const [cancelling, setCancelling] = useState<string | null>(null);
  const closeCancel = useCallback(() => setCancelling(null), []);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/client/bookings"
        className="inline-flex min-h-12 items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-600 md:min-h-8"
      >
        <ArrowLeft className="size-4" />
        Volver a Mis Reservas
      </Link>
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Detalle de Reserva</h1>

      <Block title="Espacio y slot">
        <p>
          <span className="text-neutral-500">Espacio: </span>
          <span className="font-medium text-neutral-900">{booking.space.name}</span>
        </p>
        <p>
          <span className="text-neutral-500">Slot: </span>
          <span className="font-medium text-neutral-900 tabular-nums">
            {formatWeekdayDate(booking.slot.startsAt)} | {formatTimeRange(booking.slot.startsAt, booking.slot.endsAt).replace(" a ", " - ")}
          </span>
        </p>
      </Block>

      <Block title="Servicios contratados">
        <table className="w-full">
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
      </Block>

      <Block title="Resumen de pago">
        <BookingBreakdown breakdown={booking.breakdown} totalLabel="TOTAL" />
        {booking.payment && (
          <dl className="mt-4 space-y-1 border-t border-neutral-100 pt-3">
            <div>
              <dt className="inline text-neutral-500">Método de pago: </dt>
              <dd className="inline font-medium text-neutral-900">{booking.payment.method}</dd>
            </div>
            <div>
              <dt className="inline text-neutral-500">Comprobante: </dt>
              <dd className="inline font-medium text-neutral-900">#{booking.payment.reference}</dd>
            </div>
          </dl>
        )}
      </Block>

      <section className="space-y-2 rounded-2xl bg-white p-5 text-sm ring-1 ring-neutral-200">
        <p className="flex items-center gap-2 text-neutral-700">
          Estado: <BookingStatusBadge status={booking.status} />
        </p>
        {booking.canWithdraw && booking.withdrawalDeadline && (
          <p className="text-neutral-600">
            Podés arrepentirte sin costo hasta el {formatNumericDate(booking.withdrawalDeadline)} (10 días desde el pago), con
            reintegro del total.
          </p>
        )}
      </section>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {booking.canCancel && (
          <Button type="button" variant="outline" className="text-error-600" onClick={() => setCancelling(booking.id)}>
            {booking.canWithdraw ? "Cancelar reserva (botón de arrepentimiento)" : "Cancelar reserva"}
          </Button>
        )}
        {booking.canPay && (
          <Button asChild variant="gradient">
            <Link href={`/client/bookings/${booking.id}/payment`}>Pagar</Link>
          </Button>
        )}
        {booking.canLinkEvent && (
          //! Open the event linking when events exist
          <Button type="button" variant="gradient" disabled>
            Vincular evento
          </Button>
        )}
        {booking.canRate && (
          <Button asChild variant="gradient">
            <Link href={`/client/bookings/${booking.id}/rate`}>Calificar espacio</Link>
          </Button>
        )}
      </div>

      <CancelBookingDialog bookingId={cancelling} onClose={closeCancel} />
    </div>
  );
}
