import Link from "next/link";
import { CalendarPlus, CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { BookingBreakdown } from "@/components/bookings/booking-breakdown";
import { BookingSpaceSummary } from "@/components/bookings/booking-space-summary";
import { BookingSteps } from "@/components/bookings/booking-steps";
import { Button } from "@/components/ui/button";
import type { BookingConfirmation } from "@/lib/data/bookings";
import { formatLongDate } from "@/lib/date-format";

// The end of the payment, with the look of its mockup.
export function BookingConfirmedView({ booking }: { booking: BookingConfirmation }) {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex justify-end">
        <BookingSteps current={2} />
      </div>

      <section className="relative overflow-hidden rounded-2xl bg-brand px-6 py-8 text-center sm:py-10">
        <div className="brand-glow absolute top-1/2 left-1/2 size-80 -translate-x-1/2 -translate-y-1/2" />
        <div className="relative flex flex-col items-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 shadow-lg shadow-secondary-500/30">
            <CheckCircle2 className="size-9 text-white" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-bold text-white sm:text-3xl">¡Reserva confirmada!</h1>
          <p className="mt-1 text-sm text-neutral-300">Comprobante de pago: {booking.payment.reference}</p>
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-neutral-200">
            <Mail className="size-4 text-primary-300" />
            Te enviamos el comprobante a {booking.clientEmail}
          </p>
        </div>
      </section>

      <BookingSpaceSummary space={booking.space} slot={booking.slot} />

      <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
        <div className="grid gap-x-6 gap-y-2 px-3 text-sm sm:grid-cols-2">
          <p>
            <span className="text-neutral-500">Servicios: </span>
            <span className="text-neutral-900">
              {booking.items.length > 0 ? booking.items.map((item) => item.name).join(", ") : "Sin servicios opcionales"}
            </span>
          </p>
          <p className="sm:text-right">
            <span className="text-neutral-500">Pago: </span>
            <span className="text-neutral-900">{booking.payment.method}</span>
          </p>
        </div>
        <BookingBreakdown breakdown={booking.breakdown} totalLabel="Total pagado" className="mt-3" />
      </section>

      <p className="flex items-start gap-3 rounded-2xl bg-primary-50 p-4 text-sm text-primary-900 ring-1 ring-primary-100">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary-600" />
        <span>
          Podés arrepentirte sin costo hasta el{" "}
          <span className="font-semibold">{formatLongDate(booking.withdrawalDeadline)}</span>, con el reintegro del
          total. Pasado ese plazo, la cancelación la gestiona nuestro equipo de soporte con la administración del
          espacio, según sus condiciones.
        </span>
      </p>

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        {booking.canLinkEvent && (
          <Button asChild variant="outline" className="sm:w-auto">
            <Link href={`/client/bookings/${booking.id}/link-event`}>
              <CalendarPlus className="size-4" />
              Vincular a un evento
            </Link>
          </Button>
        )}
        <Button asChild variant="gradient" className="sm:w-auto">
          <Link href="/client/bookings">Ver mis reservas</Link>
        </Button>
      </div>
    </div>
  );
}
