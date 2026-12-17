"use client";

import { Globe } from "lucide-react";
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

interface PublishArticleDialogProps {
  // The title of the draft to publish; null closes the dialog.
  title: string | null;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function PublishArticleDialog({ title, isPending, onConfirm, onClose }: PublishArticleDialogProps) {
  return (
    <AlertDialog open={title !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <DialogIcon icon={Globe} tone="success" />
          <AlertDialogTitle>Publicar artículo</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3">
              <p>Estás a punto de publicar &quot;{title}&quot;.</p>
              <p>El artículo aparecerá en el centro de ayuda y el asistente podrá usarlo en sus respuestas.</p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <Button type="button" variant="success" disabled={isPending} loading={isPending} onClick={onConfirm}>
            Publicar
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
