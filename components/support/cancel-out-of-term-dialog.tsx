"use client";

import { XCircle } from "lucide-react";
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
import { DialogIcon } from "@/components/work-screen/dialog-icon";
import type { SupportQueryDetail } from "@/lib/data/support";
import { formatWeekdayDate } from "@/lib/date-format";

interface CancelOutOfTermDialogProps {
  booking: NonNullable<SupportQueryDetail["booking"]>;
  open: boolean;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function CancelOutOfTermDialog({ booking, open, isPending, onConfirm, onClose }: CancelOutOfTermDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <DialogIcon icon={XCircle} tone="error" />
          <AlertDialogTitle>Cancelar reserva</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3">
              <p>
                Estás a punto de cancelar la reserva de &quot;{booking.spaceName}&quot; del{" "}
                {formatWeekdayDate(booking.startsAt).toLowerCase()}.
              </p>
              <p>El horario quedará disponible para otras reservas.</p>
              {booking.confirmedEventName && (
                <p>
                  El evento &quot;{booking.confirmedEventName}&quot; se cancelará y se avisará a sus invitados
                  confirmados.
                </p>
              )}
              <p>Se avisará al cliente y a los administradores del espacio.</p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Volver</AlertDialogCancel>
          <Button type="button" variant="destructive" disabled={isPending} loading={isPending} onClick={onConfirm}>
            Cancelar reserva
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
