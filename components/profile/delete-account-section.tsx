"use client";

import { useActionState } from "react";
import { AlertTriangle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/auth/password-input";
import { FormMessage } from "@/components/profile/form-message";
import { deleteAccount } from "@/lib/actions/profile";

// When the account cannot be deleted yet, the dialog only explains why.
export function DeleteAccountSection({ blockedReason }: { blockedReason: string | null }) {
  const [state, formAction, isPending] = useActionState(deleteAccount, null);

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="destructive" size="lg" className="w-full sm:w-auto">
          Eliminar cuenta
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-error-50 text-error-600 sm:mx-0">
            <AlertTriangle className="size-6" />
          </div>
          <AlertDialogTitle>
            {blockedReason ? "Todavía no podés eliminar tu cuenta" : "¿Eliminar tu cuenta?"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {blockedReason ??
              "Tus datos personales se borran y no vas a poder volver a ingresar. Lo que hiciste en la plataforma se conserva, pero ya no te identifica. Esta acción no se puede deshacer."}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {blockedReason ? (
          <AlertDialogFooter>
            <AlertDialogCancel>Entendido</AlertDialogCancel>
          </AlertDialogFooter>
        ) : (
          <form action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="deletePassword" className="text-sm font-semibold text-neutral-700">
                Ingresá tu contraseña para confirmar
              </Label>
              <PasswordInput id="deletePassword" name="currentPassword" maxLength={128} required />
            </div>

            <FormMessage state={state} />

            <AlertDialogFooter>
              <AlertDialogCancel type="button" disabled={isPending}>
                Cancelar
              </AlertDialogCancel>
              <Button type="submit" variant="destructive" disabled={isPending} loading={isPending}>
                Eliminar cuenta
              </Button>
            </AlertDialogFooter>
          </form>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
