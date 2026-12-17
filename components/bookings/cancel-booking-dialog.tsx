"use client";

import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { AlertTriangle, Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { cancelBooking, checkCancellation, type CancellationCheck } from "@/lib/actions/bookings";
import { formatArs } from "@/lib/currency";
import { formatNumericDate, formatTime } from "@/lib/date-format";

interface CancelBookingDialogProps {
  // The booking to cancel; null closes the dialog.
  bookingId: string | null;
  // Stable (useCallback): the dialog checks the rules again when it changes.
  onClose: () => void;
}

// CU-002-004: verificarReglasCancelacion picks the dialog (P-007, P-007c or P-007p).
export function CancelBookingDialog({ bookingId, onClose }: CancelBookingDialogProps) {
  const [check, setCheck] = useState<{ bookingId: string; result: CancellationCheck } | null>(null);
  const [isPending, startTransition] = useTransition();
  const current = check && check.bookingId === bookingId ? check.result : null;

  useEffect(() => {
    if (!bookingId) return;
    let ignore = false;
    checkCancellation(bookingId).then((result) => {
      if (ignore) return;
      if (result.kind === "unavailable") {
        toast.error("La reserva ya no puede cancelarse");
        onClose();
        return;
      }
      setCheck({ bookingId, result });
    });
    return () => {
      ignore = true;
    };
  }, [bookingId, onClose]);

  function confirm() {
    if (!bookingId) return;
    startTransition(async () => {
      const result = await cancelBooking(bookingId);
      onClose();
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <AlertDialog open={bookingId !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-error-50 text-error-600 sm:mx-0">
            <AlertTriangle className="size-6" />
          </div>
          <AlertDialogTitle>Cancelar Reserva</AlertDialogTitle>
          <AlertDialogDescription asChild>
            {!current || current.kind === "unavailable" ? (
              <div className="flex justify-center py-4">
                <Loader2 className="size-5 animate-spin text-primary-500" />
              </div>
            ) : current.kind === "lapsed" ? (
              <div className="space-y-3">
                <p className="font-semibold text-neutral-900">El plazo para arrepentirse sin costo ya venció.</p>
                <p>
                  La reserva en &quot;{current.spaceName}&quot; se pagó el {formatNumericDate(current.paidAt)} y el plazo de
                  10 días para arrepentirse sin costo venció el {formatNumericDate(current.deadline)}.
                </p>
                <p>
                  La cancelación la gestiona el equipo de Conflux con la administración del espacio, según sus
                  condiciones, que pueden tener costo.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <p>
                  Estás a punto de cancelar la reserva en &quot;{current.spaceName}&quot; del{" "}
                  {formatNumericDate(current.startsAt)} {formatTime(current.startsAt)}.
                </p>
                <p>Estado actual: {current.kind === "pending" ? "Pendiente de pago" : "Confirmada"}</p>
                <div>
                  <p>Al cancelar:</p>
                  <ul className="list-inside list-disc">
                    <li>Se liberará el slot de disponibilidad.</li>
                    <li>La cancelación es irreversible.</li>
                  </ul>
                </div>
                {current.kind === "confirmed" && current.confirmedEventName && (
                  <p>
                    El evento &quot;{current.confirmedEventName}&quot; está confirmado: se cancela y se avisa por correo
                    a sus invitados confirmados.
                  </p>
                )}
                {current.kind === "confirmed" && (
                  <div className="space-y-1">
                    <p className="font-semibold text-neutral-900">Sobre el reintegro:</p>
                    <p>
                      Se reintegra el total de la reserva, incluido el cargo por servicio:{" "}
                      <span className="font-semibold text-neutral-900 tabular-nums">{formatArs(current.totalAmount)}</span>.
                    </p>
                    <p>El reembolso se gestiona fuera de la plataforma.</p>
                    <p>
                      Nuestro equipo de soporte se va a comunicar con vos dentro de las 24 horas para coordinar.
                    </p>
                    <p>También podés ingresar a Soporte.</p>
                  </div>
                )}
              </div>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          {current?.kind === "lapsed" ? (
            <>
              <AlertDialogCancel>Cerrar</AlertDialogCancel>
              {/* //! Create the escalated support query with the booking when support exists */}
              <Button type="button" variant="gradient" disabled>
                Solicitar la cancelación al equipo
              </Button>
            </>
          ) : (
            <>
              <AlertDialogCancel disabled={isPending}>Volver</AlertDialogCancel>
              <Button
                type="button"
                variant="destructive"
                disabled={isPending || !current}
                loading={isPending}
                onClick={confirm}
              >
                Cancelar reserva
              </Button>
            </>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
