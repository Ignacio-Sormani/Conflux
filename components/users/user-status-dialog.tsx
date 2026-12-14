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
                <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-error-50 text-error-600 sm:mx-0">
                  <AlertTriangle className="size-6" />
                </div>
              ) : (
                <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-success-50 text-success-600 sm:mx-0">
                  <UserCheck className="size-6" />
                </div>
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
