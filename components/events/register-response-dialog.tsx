"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, MessageSquareReply } from "lucide-react";
import { toast } from "sonner";
import { INVITATION_STATUS_LABELS } from "@/components/events/invitation-status-badge";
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
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { registerResponse, type GuestToAnswer } from "@/lib/actions/guests";
import { GuestResponse, InvitationStatus } from "@/lib/enums";

const RESPONSE_LABELS: Record<GuestResponse, string> = {
  [GuestResponse.CONFIRM]: "Confirma su asistencia",
  [GuestResponse.DECLINE]: "Declina la invitación",
};

// With a response the client already loaded, only the other one is offered.
function responseOptions(guest: GuestToAnswer): GuestResponse[] {
  if (!guest.responseByClient) return [GuestResponse.CONFIRM, GuestResponse.DECLINE];
  return guest.status === InvitationStatus.CONFIRMED ? [GuestResponse.DECLINE] : [GuestResponse.CONFIRM];
}

interface RegisterResponseDialogProps {
  // The parent remounts the dialog for each guest, so the first option starts selected.
  guest: GuestToAnswer;
  onClose: () => void;
  onCapacityReached: (confirmed: number) => void;
}

export function RegisterResponseDialog({ guest, onClose, onCapacityReached }: RegisterResponseDialogProps) {
  const options = responseOptions(guest);
  const [response, setResponse] = useState<GuestResponse>(options[0]);
  const [isPending, startTransition] = useTransition();

  function register() {
    startTransition(async () => {
      const result = await registerResponse(guest.id, response);
      if (result.capacityReached) {
        onClose();
        onCapacityReached(result.capacityReached.confirmed);
      } else if (!result.success) {
        toast.error(result.message);
      } else {
        onClose();
      }
    });
  }

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <DialogIcon icon={MessageSquareReply} tone="primary" />
          <AlertDialogTitle>Registrar respuesta</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-4">
              <div className="space-y-1">
                <p>
                  Invitado:{" "}
                  <span className="font-semibold text-neutral-900">
                    {guest.firstname} {guest.lastname}
                  </span>
                </p>
                <p>
                  Estado actual:{" "}
                  <span className="font-semibold text-neutral-900">{INVITATION_STATUS_LABELS[guest.status]}</span>
                </p>
              </div>
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold text-neutral-700">Respuesta</legend>
                <RadioGroup value={response} onValueChange={(value) => setResponse(value as GuestResponse)}>
                  {options.map((option) => (
                    <div key={option} className="flex min-h-10 items-center gap-2">
                      <RadioGroupItem value={option} id={`response-${option}`} />
                      <Label htmlFor={`response-${option}`} className="text-sm text-neutral-800">
                        {RESPONSE_LABELS[option]}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </fieldset>
              <p>
                La respuesta queda registrada como cargada por vos. Podés cambiarla mientras el invitado no responda
                desde la página del evento. Si responde, vale su respuesta y ya no podés modificarla.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <Button type="button" variant="gradient" disabled={isPending} loading={isPending} onClick={register}>
            Registrar
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function CapacityReachedDialog({ confirmed, onClose }: { confirmed: number | null; onClose: () => void }) {
  return (
    <AlertDialog open={confirmed !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <DialogIcon icon={AlertTriangle} tone="warning" />
          <AlertDialogTitle>No se puede registrar la confirmación</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3">
              <p>El evento tiene {confirmed} confirmados y alcanzó su capacidad máxima.</p>
              <p>Podés registrar la declinación o ampliar la capacidad máxima del evento.</p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Volver</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
