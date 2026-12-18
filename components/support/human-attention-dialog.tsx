"use client";

import { Headset } from "lucide-react";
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

interface HumanAttentionDialogProps {
  number: number;
  open: boolean;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

// CU-004-004, prototype P-003.
export function HumanAttentionDialog({ number, open, isPending, onConfirm, onClose }: HumanAttentionDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <DialogIcon icon={Headset} tone="primary" />
          <AlertDialogTitle>Hablar con una persona</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3">
              <p>La consulta #{number} pasa al equipo de Conflux con toda la conversación.</p>
              <p>
                El asistente deja de responder en esta consulta. La respuesta te llega en la plataforma y por correo. El
                equipo atiende de lunes a viernes de 9 a 17 h.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Volver</AlertDialogCancel>
          <Button type="button" variant="gradient" disabled={isPending} loading={isPending} onClick={onConfirm}>
            Solicitar atención
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
