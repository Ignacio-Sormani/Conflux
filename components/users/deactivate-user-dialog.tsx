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
import type { ManagedUser } from "@/lib/data/users";
import { UserRole } from "@/lib/enums";

interface DeactivateUserDialogProps {
  user: ManagedUser | null;
  isPending: boolean;
  onConfirm: (user: ManagedUser) => void;
  onClose: () => void;
}

export function DeactivateUserDialog({ user, isPending, onConfirm, onClose }: DeactivateUserDialogProps) {
  return (
    <AlertDialog open={user !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        {user && (
          <>
            <AlertDialogHeader>
              <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-error-50 text-error-600 sm:mx-0">
                <AlertTriangle className="size-6" />
              </div>
              <AlertDialogTitle>
                ¿Desactivar a {user.firstname} {user.lastname}?
              </AlertDialogTitle>
              <AlertDialogDescription>
                No va a poder ingresar a la plataforma hasta que lo vuelvas a activar.
                {user.role === UserRole.CLIENT && " Sus reservas, sus eventos y su plan no cambian."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
              <Button
                type="button"
                variant="destructive"
                disabled={isPending}
                loading={isPending}
                onClick={() => onConfirm(user)}
              >
                Desactivar
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
