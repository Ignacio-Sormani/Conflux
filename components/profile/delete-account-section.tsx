"use client";

import { useActionState, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { FieldError } from "@/components/auth/field-error";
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
import { deleteAccountSchema, formErrors } from "@/lib/validations";

// When the account cannot be deleted yet, the dialog only explains why.
export function DeleteAccountSection({ blockedReason }: { blockedReason: string | null }) {
  const [state, formAction, isPending] = useActionState(deleteAccount, null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(deleteAccountSchema, event.currentTarget);
    setErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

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
          <AlertDialogTitle>{blockedReason ? "Todavía no podés eliminar tu cuenta" : "Eliminar cuenta"}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            {blockedReason ? (
              <p>{blockedReason}</p>
            ) : (
              <div className="space-y-3">
                <p>Estás a punto de eliminar tu cuenta.</p>
                <p>Tus datos personales se borrarán y no podrás volver a ingresar.</p>
                <p>Lo que hiciste en la plataforma se conservará, pero ya no te identificará. Esta acción no se puede deshacer.</p>
              </div>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {blockedReason ? (
          <AlertDialogFooter>
            <AlertDialogCancel>Entendido</AlertDialogCancel>
          </AlertDialogFooter>
        ) : (
          <form action={formAction} onSubmit={validateFields} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="deletePassword" className="text-sm font-semibold text-neutral-700">
                Ingresá tu contraseña para confirmar
              </Label>
              <PasswordInput id="deletePassword" name="currentPassword" maxLength={128} />
              <FieldError message={errors.currentPassword} />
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
