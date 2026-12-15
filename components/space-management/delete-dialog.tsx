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
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-error-50 text-error-600 sm:mx-0">
            <AlertTriangle className="size-6" />
          </div>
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
