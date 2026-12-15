"use client";

import { Layers } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export interface ServiceInPack {
  serviceName: string;
  packNames: string[];
}

// A service cannot be deleted while a pack includes it.
export function ServiceInPackDialog({ block, onClose }: { block: ServiceInPack | null; onClose: () => void }) {
  const several = (block?.packNames.length ?? 0) > 1;

  return (
    <AlertDialog open={block !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        {block && (
          <>
            <AlertDialogHeader>
              <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-warning-50 text-warning-600 sm:mx-0">
                <Layers className="size-6" />
              </div>
              <AlertDialogTitle>No se puede eliminar el servicio</AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div className="space-y-3">
                  <p>
                    El servicio &quot;{block.serviceName}&quot; está incluido en{" "}
                    {several ? "los siguientes packs:" : "el siguiente pack:"}
                  </p>
                  <ul className="space-y-1">
                    {block.packNames.map((name) => (
                      <li key={name}>- {name}</li>
                    ))}
                  </ul>
                  <p>
                    Para eliminarlo, primero tenés que eliminar o modificar{" "}
                    {several ? "los packs que lo contienen." : "el pack que lo contiene."}
                  </p>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cerrar</AlertDialogCancel>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
