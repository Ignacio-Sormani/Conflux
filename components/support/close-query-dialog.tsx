"use client";

import { CheckCircle2 } from "lucide-react";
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

interface CloseQueryDialogProps {
  number: number;
  open: boolean;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

// CU-004-005, prototype P-004.
export function CloseQueryDialog({ number, open, isPending, onConfirm, onClose }: CloseQueryDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <DialogIcon icon={CheckCircle2} tone="success" />
          <AlertDialogTitle>Cerrar la consulta</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3">
              <p>Vas a dar por resuelta la consulta #{number}.</p>
              <p>Una vez cerrada no se pueden agregar mensajes. Si necesitás ayuda después, podés iniciar una nueva.</p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Volver</AlertDialogCancel>
          <Button type="button" variant="success" disabled={isPending} loading={isPending} onClick={onConfirm}>
            Cerrar consulta
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
