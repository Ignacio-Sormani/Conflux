"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { FieldError } from "@/components/auth/field-error";
import { BookingBreakdown } from "@/components/bookings/booking-breakdown";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { confirmPayment } from "@/lib/actions/bookings";
import type { BookingDetail } from "@/lib/data/bookings";
import { formatDeadline, formatTimeRange, formatWeekdayDate } from "@/lib/date-format";

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
      <h2 className="font-heading text-xs font-bold tracking-[0.14em] text-neutral-500 uppercase">{title}</h2>
      <div className="mt-3 text-sm text-neutral-700">{children}</div>
    </section>
  );
}

// CU-002-003, prototypes P-004 and P-004v.
export function BookingPaymentView({ booking }: { booking: BookingDetail }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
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
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/client/bookings"
        className="inline-flex min-h-12 items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-600 md:min-h-8"
      >
        <ArrowLeft className="size-4" />
        Volver a Mis Reservas
      </Link>
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Confirmar Reserva — Pago</h1>

      <Block title="Resumen de reserva">
        <dl className="space-y-1">
          <div>
            <dt className="inline text-neutral-500">Espacio: </dt>
            <dd className="inline font-medium text-neutral-900">{booking.space.name}</dd>
          </div>
          <div>
            <dt className="inline text-neutral-500">Slot: </dt>
            <dd className="inline font-medium text-neutral-900 tabular-nums">
              {formatWeekdayDate(booking.slot.startsAt)} | {formatTimeRange(booking.slot.startsAt, booking.slot.endsAt).replace(" a ", " - ")}
            </dd>
          </div>
          <div>
            <dt className="inline text-neutral-500">Servicios: </dt>
            <dd className="inline font-medium text-neutral-900">
              {booking.items.length > 0 ? booking.items.map((item) => item.name).join(", ") : "—"}
            </dd>
          </div>
        </dl>
      </Block>

      <Block title="Desglose de precio">
        <BookingBreakdown breakdown={booking.breakdown} totalLabel="TOTAL A PAGAR" />
      </Block>

      <Block title="Método de pago">
        <p>El pago se procesa a través de Mercado Pago.</p>
        <p className="text-neutral-500">(tarjeta de crédito/débito, dinero en cuenta o transferencia, según la pasarela)</p>
      </Block>

      <div className="space-y-2 rounded-xl bg-warning-50 p-4 text-sm text-warning-800 ring-1 ring-warning-200">
        <p className="flex items-start gap-2">
          <Clock className="mt-0.5 size-4 shrink-0" />
          <span>
            <span className="font-semibold">Vence el {formatDeadline(booking.paymentDueAt)}.</span> Si no se realiza el pago,
            la reserva se cancelará automáticamente.
          </span>
        </p>
        <p className="text-warning-700">
          Una vez pagada, podés arrepentirte sin costo dentro de los 10 días corridos, con el reintegro del total.
        </p>
      </div>

      {error && <FieldError message={error} />}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button asChild variant="ghost" size="lg">
          <Link href="/client/bookings">Cancelar</Link>
        </Button>
        <Button type="button" variant="gradient" size="lg" disabled={isPending} loading={isPending} onClick={pay}>
          Confirmar y pagar
        </Button>
      </div>

      <AlertDialog open={expiredSpaceId !== undefined}>
        <AlertDialogContent>
          <AlertDialogHeader>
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
