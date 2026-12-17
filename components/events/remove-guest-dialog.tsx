"use client";

import { AlertTriangle } from "lucide-react";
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
import type { GuestRemoval } from "@/lib/actions/guests";

export interface RemovalTarget extends GuestRemoval {
  id: string;
  firstname: string;
  lastname: string;
}

interface RemoveGuestDialogProps {
  guest: RemovalTarget | null;
  eventName: string;
  isPending: boolean;
  onConfirm: (guestId: string) => void;
  onClose: () => void;
}

export function RemoveGuestDialog({ guest, eventName, isPending, onConfirm, onClose }: RemoveGuestDialogProps) {
  return (
    <AlertDialog open={guest !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        {guest && (
          <>
            <AlertDialogHeader>
              <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-error-50 text-error-600 sm:mx-0">
                <AlertTriangle className="size-6" />
              </div>
              <AlertDialogTitle>Quitar invitado</AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div className="space-y-3">
                  <p>
                    Estás a punto de quitar a {guest.firstname} {guest.lastname} de la lista de &quot;{eventName}&quot;.
                  </p>
                  {guest.received && (
                    <div>
                      <p>
                        <strong className="text-neutral-900">{guest.firstname} ya recibió la invitación.</strong> Al
                        quitarlo:
                      </p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-5">
                        <li>Su código deja de ser válido.</li>
                        <li>No puede confirmar su asistencia ni acreditarse.</li>
                        <li>No recibe más comunicaciones del evento.</li>
                      </ul>
                    </div>
                  )}
                  {guest.notifyVoiding && <p>Le avisamos por correo que su invitación quedó anulada.</p>}
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending}>Volver</AlertDialogCancel>
              <Button
                type="button"
                variant="destructive"
                disabled={isPending}
                loading={isPending}
                onClick={() => onConfirm(guest.id)}
              >
                Quitar invitado
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
