"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ChevronLeft, Clock, ExternalLink, Lock } from "lucide-react";
import { FieldError } from "@/components/auth/field-error";
import { BookingBreakdown } from "@/components/bookings/booking-breakdown";
import { BookingSpaceSummary } from "@/components/bookings/booking-space-summary";
import { BookingSteps } from "@/components/bookings/booking-steps";
import { WithdrawalNotice } from "@/components/bookings/withdrawal-notice";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { DialogIcon } from "@/components/work-screen/dialog-icon";
import { confirmPayment } from "@/lib/actions/bookings";
import type { BookingDetail } from "@/lib/data/bookings";
import { formatDay, formatTime } from "@/lib/date-format";

// CU-002-003, prototypes P-004 and P-004v, with the look of its mockup. The method and
// the installments are chosen on the gateway checkout, so this screen only informs them.
export function BookingPaymentView({ booking, rejected }: { booking: BookingDetail; rejected: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState(rejected ? "El pago fue rechazado. Podés intentar de nuevo con otro medio de pago." : undefined);
  const [expiredSpaceId, setExpiredSpaceId] = useState<string>();

  function pay() {
    setError(undefined);
    startTransition(async () => {
      const result = await confirmPayment(booking.id);
      if (result.expired) {
        setExpiredSpaceId(result.spaceId);
      } else if (!result.success) {
        setError(result.message);
      }
    });
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link
        href="/client/bookings"
        className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-neutral-500 hover:text-primary-700"
      >
        <ChevronLeft className="size-4" />
        Volver a Mis Reservas
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Confirmar reserva y pagar</h1>
        <BookingSteps current={1} />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <section className="space-y-3">
            <h2 className="font-heading text-xs font-bold tracking-[0.14em] text-neutral-500 uppercase">
              Resumen de la reserva
            </h2>
            <BookingSpaceSummary space={booking.space} slot={booking.slot} />
            <p className="rounded-xl bg-white px-4 py-3 text-sm text-neutral-700 ring-1 ring-neutral-200">
              <span className="text-neutral-500">Servicios: </span>
              {booking.items.length > 0 ? booking.items.map((item) => item.name).join(", ") : "Sin servicios opcionales"}
            </p>
          </section>

          <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
            <h2 className="font-heading text-xs font-bold tracking-[0.14em] text-neutral-500 uppercase">Método de pago</h2>
            <p className="mt-2 text-sm text-neutral-700">
              El pago se procesa a través de Mercado Pago. Al confirmar, vas a elegir ahí el medio de pago y, con tarjeta de
              crédito, la cantidad de cuotas.
            </p>
            <p className="mt-3 text-xs text-neutral-500">
              Mercado Pago informa el costo de las cuotas antes de pagar. Ese costo lo paga quien compra.
            </p>
          </section>
        </div>

        <aside className="rounded-2xl bg-white p-5 shadow-lg ring-1 shadow-brand-night/5 ring-neutral-200 lg:sticky lg:top-6">
          <h2 className="px-3 font-heading text-xs font-bold tracking-[0.14em] text-neutral-500 uppercase">Desglose del precio</h2>
          <BookingBreakdown breakdown={booking.breakdown} totalLabel="Total a pagar" className="mt-2" />
          <p className="mt-4 flex items-start gap-2 rounded-lg bg-warning-50 p-3 text-xs text-warning-800 ring-1 ring-warning-200">
            <Clock className="size-4 shrink-0" />
            <span>
              <span className="font-semibold">
                Vence el {formatDay(booking.paymentDueAt).toLowerCase()} a las {formatTime(booking.paymentDueAt)}.
              </span>{" "}
              Si no se realiza el pago, la reserva se cancela automáticamente.
            </span>
          </p>
          <WithdrawalNotice className="mt-3" />
          {error && (
            <div className="mt-3">
              <FieldError message={error} />
            </div>
          )}
          <div className="mt-4 flex flex-col gap-2">
            <Button
              type="button"
              variant="gradient"
              size="lg"
              className="w-full"
              disabled={isPending}
              loading={isPending}
              onClick={pay}
            >
              <Lock className="size-4" />
              Confirmar y pagar
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-neutral-500">
              <ExternalLink className="size-3.5" />
              Te llevamos a Mercado Pago para completar el pago
            </p>
            <Button asChild variant="ghost" className="w-full">
              <Link href="/client/bookings">Cancelar</Link>
            </Button>
          </div>
        </aside>
      </div>

      <AlertDialog open={expiredSpaceId !== undefined}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <DialogIcon icon={AlertTriangle} tone="warning" />
            <AlertDialogTitle>Reserva vencida</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>La reserva se canceló porque no se pagó dentro del plazo.</p>
                <p>El horario puede seguir disponible.</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button type="button" variant="gradient" onClick={() => router.push(`/explore/${expiredSpaceId}`)}>
              Volver al espacio
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
