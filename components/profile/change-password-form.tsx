"use client";

import { useActionState, useState } from "react";
import { FieldError } from "@/components/auth/field-error";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordRequirements } from "@/components/password-requirements";
import { FormMessage } from "@/components/profile/form-message";
import { changePassword } from "@/lib/actions/profile";
import { changePasswordSchema, formErrors, PASSWORD_MAX_LENGTH } from "@/lib/validations";

export function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState(changePassword, null);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(changePasswordSchema, event.currentTarget);
    setErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  // React empties the fields when the action ends; the copy of the new password
  // kept for the requirements is emptied with them.
  return (
    <form
      action={formAction}
      onSubmit={validateFields}
      onReset={() => setPassword("")}
      noValidate
      className="space-y-4"
    >
      <div className="space-y-2">
        <Label htmlFor="currentPassword" className="text-sm font-semibold text-neutral-700">
          Contraseña actual
        </Label>
        <PasswordInput id="currentPassword" name="currentPassword" maxLength={128} />
        <FieldError message={errors.currentPassword} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-semibold text-neutral-700">
            Nueva contraseña
          </Label>
          <PasswordInput
            id="password"
            name="password"
            maxLength={PASSWORD_MAX_LENGTH}
            onChange={(e) => setPassword(e.target.value)}
          />
          <FieldError message={errors.password} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="passwordrepeat" className="text-sm font-semibold text-neutral-700">
            Confirmar contraseña
          </Label>
          <PasswordInput id="passwordrepeat" name="passwordrepeat" maxLength={PASSWORD_MAX_LENGTH} />
          <FieldError message={errors.passwordrepeat} />
        </div>
      </div>

      <PasswordRequirements password={password} iconClassName="text-primary-600" />

      <FormMessage state={state} />

      <div className="flex justify-end">
        <Button
          type="submit"
          variant="gradient"
          size="lg"
          className="w-full sm:w-auto"
          disabled={isPending}
          loading={isPending}
        >
          Cambiar contraseña
        </Button>
      </div>
    </form>
  );
}
