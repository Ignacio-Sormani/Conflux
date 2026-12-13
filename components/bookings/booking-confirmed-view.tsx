import Link from "next/link";
import { CalendarPlus, CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { BookingBreakdownTable } from "@/components/bookings/booking-breakdown-table";
import { BookingSpaceSummary } from "@/components/bookings/booking-space-summary";
import { BookingSteps } from "@/components/bookings/booking-steps";
import { buttonVariants } from "@/components/ui/button";
import type { BookingBreakdown } from "@/lib/pricing/booking-pricing";
import { formatLongDate } from "@/lib/date-format";
import type { AvailabilitySlot, Pack, Service, Space } from "@/lib/mocks/types";
import { cn } from "@/lib/utils";

interface BookingConfirmedViewProps {
  paymentReference: string;
  space: Space;
  slot: AvailabilitySlot;
  services: Service[];
  packs: Pack[];
  breakdown: BookingBreakdown;
  paymentLabel: string;
  clientEmail: string;
  freeCancellationUntil: string;
  bookingsHref: string;
  linkEventHref: string;
}

export function BookingConfirmedView({
  paymentReference,
  space,
  slot,
  services,
  packs,
  breakdown,
  paymentLabel,
  clientEmail,
  freeCancellationUntil,
  bookingsHref,
  linkEventHref,
}: BookingConfirmedViewProps) {
  const chosenNames = [...packs.map((p) => p.name), ...services.map((s) => s.name)];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex justify-end">
        <BookingSteps current={2} />
      </div>

      <section className="relative overflow-hidden rounded-2xl bg-brand px-6 py-8 text-center sm:py-10">
        <div className="brand-glow absolute left-1/2 top-1/2 size-80 -translate-x-1/2 -translate-y-1/2" />
        <div className="relative flex flex-col items-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 shadow-lg shadow-secondary-500/30">
            <CheckCircle2 className="size-9 text-white" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-bold text-white sm:text-3xl">
            ¡Reserva confirmada!
          </h1>
          <p className="mt-1 text-sm text-neutral-300">Comprobante de pago: {paymentReference}</p>
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-neutral-200">
            <Mail className="size-4 text-primary-300" />
            Te enviamos el comprobante a {clientEmail}
          </p>
        </div>
      </section>

      <BookingSpaceSummary space={space} slot={slot} />

      <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
        <div className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          <p>
            <span className="text-neutral-500">Servicios: </span>
            <span className="text-neutral-900">
              {chosenNames.length > 0 ? chosenNames.join(", ") : "Sin servicios opcionales"}
            </span>
          </p>
          <p className="sm:text-right">
            <span className="text-neutral-500">Pago: </span>
            <span className="text-neutral-900">{paymentLabel}</span>
          </p>
        </div>
        <BookingBreakdownTable breakdown={breakdown} totalLabel="Total pagado" className="mt-3" />
      </section>

      <p className="flex items-start gap-3 rounded-2xl bg-primary-50 p-4 text-sm text-primary-900 ring-1 ring-primary-100">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary-600" />
        <span>
          Podés arrepentirte sin costo hasta el{" "}
          <span className="font-semibold">{formatLongDate(freeCancellationUntil)}</span>, con el
          reintegro del total. Pasado ese plazo, la cancelación la gestiona nuestro equipo de
          soporte con la administración del espacio, según sus condiciones.
        </span>
      </p>

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Link href={linkEventHref} className={cn(buttonVariants({ variant: "outline" }), "sm:w-auto")}>
          <CalendarPlus className="size-4" />
          Vincular a un evento
        </Link>
        <Link href={bookingsHref} className={cn(buttonVariants({ variant: "gradient" }), "sm:w-auto")}>
          Ver mis reservas
        </Link>
      </div>
    </div>
  );
}
