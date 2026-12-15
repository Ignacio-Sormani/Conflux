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
import type { AdministrationAdmin } from "@/lib/data/administrations";

interface AdministratorStatusDialogProps {
  admin: AdministrationAdmin | null;
  isPending: boolean;
  onConfirm: (admin: AdministrationAdmin) => void;
  onClose: () => void;
}

// Confirms both changes: deactivating an active administrator or activating an inactive one.
export function AdministratorStatusDialog({ admin, isPending, onConfirm, onClose }: AdministratorStatusDialogProps) {
  const deactivating = admin?.isActive ?? false;

  return (
    <AlertDialog open={admin !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        {admin && (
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
              <AlertDialogTitle>{deactivating ? "Desactivar administrador" : "Activar administrador"}</AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div className="space-y-3">
                  <p>
                    Estás a punto de {deactivating ? "desactivar" : "activar"} &quot;{admin.firstname} {admin.lastname}
                    &quot;.
                  </p>
                  <p>
                    {deactivating
                      ? "No podrá iniciar sesión hasta que lo vuelvas a activar."
                      : "Podrá volver a iniciar sesión y gestionar la administración."}
                  </p>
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
                onClick={() => onConfirm(admin)}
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
