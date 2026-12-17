import { z as zod } from "zod";
import { GuestResponse } from "@/lib/enums";
import { requiredTextSchema, TEXT_MAX_LENGTH } from "./fields";

function optionalTextSchema(label: string) {
  return zod
    .string()
    .trim()
    .max(TEXT_MAX_LENGTH, { error: `${label} no puede tener más de ${TEXT_MAX_LENGTH} caracteres` })
    .transform((value) => value || undefined);
}

// The email is optional, but when it is entered it must be valid.
export const guestSchema = zod.object({
  firstname: requiredTextSchema("El nombre"),
  lastname: requiredTextSchema("El apellido"),
  email: zod
    .string()
    .trim()
    .toLowerCase()
    .refine((value) => value === "" || zod.email().safeParse(value).success, {
      error: "El correo electrónico no tiene un formato válido.",
    })
    .transform((value) => value || undefined),
  phone: optionalTextSchema("El teléfono"),
  description: optionalTextSchema("La descripción"),
});

export const guestResponseSchema = zod.enum(GuestResponse);

// The code of a guest, as the invitation link or the check-in brings it.
export const invitationCodeSchema = zod
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{6}$/, { error: "El código no es válido" });
