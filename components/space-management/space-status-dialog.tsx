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

export interface StatusTarget {
  id: string;
  name: string;
  isActive: boolean;
}

interface SpaceStatusDialogProps {
  space: StatusTarget | null;
  isPending: boolean;
  onConfirm: (space: StatusTarget) => void;
  onClose: () => void;
}

// The two confirmation dialogs of the prototype: deactivate and activate a space.
export function SpaceStatusDialog({ space, isPending, onConfirm, onClose }: SpaceStatusDialogProps) {
  const deactivating = space?.isActive ?? false;

  return (
    <AlertDialog open={space !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        {space && (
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
              <AlertDialogTitle>{deactivating ? "Desactivar espacio" : "Activar espacio"}</AlertDialogTitle>
              <AlertDialogDescription asChild>
                {deactivating ? (
                  <div className="space-y-3">
                    <p>Estás a punto de desactivar &quot;{space.name}&quot;.</p>
                    <p>
                      El espacio dejará de aparecer en los resultados de búsqueda y no recibirá nuevas reservas.
                    </p>
                    <p>
                      Las reservas confirmadas y las pendientes de pago no serán afectadas y siguen su ciclo de vida
                      normal.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p>Estás a punto de activar &quot;{space.name}&quot;.</p>
                    <p>
                      El espacio volverá a aparecer en los resultados de búsqueda y podrá recibir nuevas reservas cuando
                      su administración esté activa.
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
                onClick={() => onConfirm(space)}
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
