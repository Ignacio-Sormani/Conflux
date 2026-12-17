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
import { DialogIcon } from "@/components/work-screen/dialog-icon";

interface DeleteDialogProps {
  // "slot", "servicio", "pack" or "imagen", for the title "Eliminar {entity}".
  entity: string;
  // What is deleted, shown in quotes; null closes the dialog.
  name: string | null;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteDialog({ entity, name, isPending, onConfirm, onClose }: DeleteDialogProps) {
  return (
    <AlertDialog open={name !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <DialogIcon icon={AlertTriangle} tone="error" />
          <AlertDialogTitle>Eliminar {entity}</AlertDialogTitle>
          <AlertDialogDescription>Estás a punto de eliminar &quot;{name}&quot;.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <Button type="button" variant="destructive" disabled={isPending} loading={isPending} onClick={onConfirm}>
            Eliminar
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
