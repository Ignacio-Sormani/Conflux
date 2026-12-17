"use client";

import { AlertTriangle, UserCheck } from "lucide-react";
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
import type { ManagedUser } from "@/lib/data/users";
import { UserRole } from "@/lib/enums";

interface UserStatusDialogProps {
  user: ManagedUser | null;
  isPending: boolean;
  onConfirm: (user: ManagedUser) => void;
  onClose: () => void;
}

// Confirms both changes: deactivating an active user or activating an inactive one.
export function UserStatusDialog({ user, isPending, onConfirm, onClose }: UserStatusDialogProps) {
  const deactivating = user?.isActive ?? false;

  return (
    <AlertDialog open={user !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        {user && (
          <>
            <AlertDialogHeader>
              {deactivating ? (
                <DialogIcon icon={AlertTriangle} tone="error" />
              ) : (
                <DialogIcon icon={UserCheck} tone="success" />
              )}
              <AlertDialogTitle>{deactivating ? "Desactivar usuario" : "Activar usuario"}</AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div className="space-y-3">
                  <p>
                    Estás a punto de {deactivating ? "desactivar" : "activar"} &quot;{user.firstname} {user.lastname}
                    &quot;.
                  </p>
                  <p>
                    {deactivating
                      ? "El usuario no podrá ingresar a la plataforma hasta que se lo vuelva a activar."
                      : "El usuario podrá volver a ingresar a la plataforma."}
                  </p>
                  {user.role === UserRole.CLIENT && (
                    <p>Sus reservas, sus eventos y su plan no serán afectados.</p>
                  )}
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
              <Button
                type="button"
                variant={deactivating ? "destructive" : "success"}
                disabled={isPending}
                loading={isPending}
                onClick={() => onConfirm(user)}
              >
                {deactivating ? "Desactivar" : "Activar"}
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
