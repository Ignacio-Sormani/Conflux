import Link from "next/link";
import { ChevronLeft, Clock, ExternalLink, Lock } from "lucide-react";
import { BookingBreakdownTable } from "@/components/bookings/booking-breakdown-table";
import { BookingSpaceSummary } from "@/components/bookings/booking-space-summary";
import { BookingSteps } from "@/components/bookings/booking-steps";
import { WithdrawalNotice } from "@/components/bookings/withdrawal-notice";
import { buttonVariants } from "@/components/ui/button";
import type { BookingBreakdown } from "@/lib/pricing/booking-pricing";
import { formatDay, formatTime } from "@/lib/date-format";
import type { AvailabilitySlot, Pack, Service, Space } from "@/lib/mocks/types";
import { cn } from "@/lib/utils";

// Method and installments are chosen on the gateway checkout, so this screen
// only informs them.

interface BookingPaymentViewProps {
  space: Space;
  slot: AvailabilitySlot;
  services: Service[];
  packs: Pack[];
  breakdown: BookingBreakdown;
  dueAt: string;
  /** The booking already exists as pending payment, so going back leads to the bookings list. */
  bookingsHref: string;
  cancelHref: string;
  checkoutHref: string;
}

export function BookingPaymentView({
  space,
  slot,
  services,
  packs,
  breakdown,
  dueAt,
  bookingsHref,
  cancelHref,
  checkoutHref,
}: BookingPaymentViewProps) {
  const chosenNames = [...packs.map((p) => p.name), ...services.map((s) => s.name)];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link
        href={bookingsHref}
        className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-neutral-500 hover:text-primary-700"
      >
        <ChevronLeft className="size-4" />
        Volver a Mis Reservas
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">
          Confirmar reserva y pagar
        </h1>
        <BookingSteps current={1} />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <section className="space-y-3">
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">
              Resumen de la reserva
            </h2>
            <BookingSpaceSummary space={space} slot={slot} />
            <p className="rounded-xl bg-white px-4 py-3 text-sm text-neutral-700 ring-1 ring-neutral-200">
              <span className="text-neutral-500">Servicios: </span>
              {chosenNames.length > 0 ? chosenNames.join(", ") : "Sin servicios opcionales"}
            </p>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">
              Método de pago
            </h2>
            <p className="mt-2 text-sm text-neutral-700">
              El pago se procesa a través de Mercado Pago. Al confirmar, vas a elegir ahí el medio
              de pago y, con tarjeta de crédito, la cantidad de cuotas.
            </p>
            <p className="mt-3 text-xs text-neutral-500">
              Mercado Pago informa el costo de las cuotas antes de pagar. Ese costo lo paga quien
              compra.
            </p>
          </section>
        </div>

        <aside className="rounded-2xl bg-white p-5 shadow-lg shadow-brand-night/5 ring-1 ring-neutral-200 lg:sticky lg:top-6">
          <h2 className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">
            Desglose del precio
          </h2>
          <BookingBreakdownTable breakdown={breakdown} totalLabel="Total a pagar" className="mt-2" />
          <p className="mt-4 flex items-start gap-2 rounded-lg bg-warning-50 p-3 text-xs text-warning-800 ring-1 ring-warning-200">
            <Clock className="mt-0.5 size-4 shrink-0" />
            <span>
              <span className="font-semibold">
                Vence el {formatDay(dueAt).toLowerCase()} a las {formatTime(dueAt)}.
              </span>{" "}
              Si no se realiza el pago, la reserva se cancela automáticamente.
            </span>
          </p>
          <WithdrawalNotice className="mt-3" />
          <div className="mt-4 flex flex-col gap-2">
            <Link
              href={checkoutHref}
              className={cn(buttonVariants({ variant: "gradient", size: "lg" }), "w-full")}
            >
              <Lock className="size-4" />
              Confirmar y pagar
            </Link>
            <p className="flex items-center justify-center gap-1.5 text-xs text-neutral-500">
              <ExternalLink className="size-3.5" />
              Te llevamos a Mercado Pago para completar el pago
            </p>
            <Link href={cancelHref} className={cn(buttonVariants({ variant: "ghost" }), "w-full")}>
              Cancelar
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
