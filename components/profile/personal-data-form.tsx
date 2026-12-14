"use client";

import { useActionState, useState } from "react";
import { Mail, Phone, User } from "lucide-react";
import { FieldError } from "@/components/auth/field-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormMessage } from "@/components/profile/form-message";
import { updateProfile } from "@/lib/actions/profile";
import type { Profile } from "@/lib/data/profile";
import { UserRole } from "@/lib/enums";
import { formErrors, profileSchema, TEXT_MAX_LENGTH } from "@/lib/validations";

export function PersonalDataForm({ profile }: { profile: Profile }) {
  const [state, formAction, isPending] = useActionState(updateProfile, null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const isClient = profile.role === UserRole.CLIENT;

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(profileSchema, event.currentTarget);
    setErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  return (
    <form action={formAction} onSubmit={validateFields} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="firstname" className="text-sm font-semibold text-neutral-700">
            Nombre
          </Label>
          <Input
            id="firstname"
            name="firstname"
            defaultValue={state?.fields?.firstname ?? profile.firstname}
            maxLength={TEXT_MAX_LENGTH}
            variant={errors.firstname ? "error" : "default"}
            leftIcon={<User />}
            inputSize="lg"
          />
          <FieldError message={errors.firstname} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastname" className="text-sm font-semibold text-neutral-700">
            Apellido
          </Label>
          <Input
            id="lastname"
            name="lastname"
            defaultValue={state?.fields?.lastname ?? profile.lastname}
            maxLength={TEXT_MAX_LENGTH}
            variant={errors.lastname ? "error" : "default"}
            leftIcon={<User />}
            inputSize="lg"
          />
          <FieldError message={errors.lastname} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-semibold text-neutral-700">
          Dirección de email
        </Label>
        <Input id="email" value={profile.email} readOnly disabled leftIcon={<Mail />} inputSize="lg" />
        <p className="text-xs text-neutral-500">El email identifica tu cuenta y no se puede cambiar.</p>
      </div>

      {isClient && (
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-sm font-semibold text-neutral-700">
            Teléfono <span className="font-normal text-neutral-500">(opcional)</span>
          </Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            placeholder="+54 11 1234-5678"
            defaultValue={state?.fields?.phone ?? profile.phone ?? ""}
            maxLength={20}
            variant={errors.phone ? "error" : "default"}
            leftIcon={<Phone />}
            inputSize="lg"
          />
          <FieldError message={errors.phone} />
        </div>
      )}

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
          Guardar cambios
        </Button>
      </div>
    </form>
  );
}
