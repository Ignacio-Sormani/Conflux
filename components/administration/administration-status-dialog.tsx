"use client";

import { AlertTriangle, CircleCheck } from "lucide-react";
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

export interface AdministrationStatusTarget {
  id: string;
  name: string;
  isActive: boolean;
}

interface AdministrationStatusDialogProps {
  administration: AdministrationStatusTarget | null;
  isPending: boolean;
  onConfirm: (administration: AdministrationStatusTarget) => void;
  onClose: () => void;
}

// Confirms both changes, in the format of the space dialogs (P-008 and P-008h).
export function AdministrationStatusDialog({ administration, isPending, onConfirm, onClose }: AdministrationStatusDialogProps) {
  const deactivating = administration?.isActive ?? false;

  return (
    <AlertDialog open={administration !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        {administration && (
          <>
            <AlertDialogHeader>
              {deactivating ? (
                <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-error-50 text-error-600 sm:mx-0">
                  <AlertTriangle className="size-6" />
                </div>
              ) : (
                <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-success-50 text-success-600 sm:mx-0">
                  <CircleCheck className="size-6" />
                </div>
              )}
              <AlertDialogTitle>{deactivating ? "Desactivar administración" : "Activar administración"}</AlertDialogTitle>
              <AlertDialogDescription asChild>
                {deactivating ? (
                  <div className="space-y-3">
                    <p>Estás a punto de desactivar &quot;{administration.name}&quot;.</p>
                    <p>Sus espacios dejarán de aparecer en los resultados de búsqueda y no recibirán nuevas reservas.</p>
                    <p>
                      Las reservas confirmadas y las pendientes de pago no serán afectadas y siguen su ciclo de vida
                      normal.
                    </p>
                    <p>Sus administradores podrán seguir gestionando la administración y sus espacios.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p>Estás a punto de activar &quot;{administration.name}&quot;.</p>
                    <p>
                      Sus espacios activos volverán a aparecer en los resultados de búsqueda y podrán recibir nuevas
                      reservas.
                    </p>
                  </div>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
              <Button
                type="button"
                variant={deactivating ? "destructive" : "success"}
                disabled={isPending}
                loading={isPending}
                onClick={() => onConfirm(administration)}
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
