"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { updateEmailNotifications } from "@/lib/actions/profile";
import { UserRole } from "@/lib/enums";

// Each role receives different notices (see lib/notifications/changes.ts).
const LABELS: Record<UserRole, string> = {
  [UserRole.CLIENT]:
    "Recibir por correo los avisos de mis reservas, de mis consultas de soporte y de las respuestas de mis invitados",
  [UserRole.ADMIN]:
    "Recibir por correo los avisos de las reservas de los espacios de mi administración: nuevas reservas confirmadas y cancelaciones",
  [UserRole.SUPERADMIN]:
    "Recibir por correo los avisos de cancelaciones de reservas confirmadas y de las consultas de soporte derivadas al equipo",
};

interface EmailNotificationsToggleProps {
  enabled: boolean;
  role: UserRole;
}

export function EmailNotificationsToggle({ enabled, role }: EmailNotificationsToggleProps) {
  const [checked, setChecked] = useState(enabled);
  const [isPending, startTransition] = useTransition();

  const handleChange = (value: boolean) => {
    setChecked(value);
    startTransition(async () => {
      const result = await updateEmailNotifications(value);
      if (result.success) {
        toast.success(result.message);
      } else {
        setChecked(!value);
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex min-h-12 items-center justify-between gap-4">
        <Label htmlFor="emailNotifications" className="text-sm text-neutral-700">
          {LABELS[role]}
        </Label>
        <Switch
          id="emailNotifications"
          checked={checked}
          onCheckedChange={handleChange}
          disabled={isPending}
        />
      </div>
      {role === UserRole.CLIENT && (
        <p className="text-xs text-neutral-500">
          La confirmación de cada reserva que pagás te llega siempre por correo, como constancia.
        </p>
      )}
    </div>
  );
}
