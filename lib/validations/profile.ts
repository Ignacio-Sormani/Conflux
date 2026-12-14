import { z as zod } from "zod";
import { firstnameSchema, lastnameSchema, optionalPhoneSchema, passwordSchema } from "./fields";

const currentPasswordSchema = zod.string().min(1, { error: "Ingresá tu contraseña actual" });

export const profileSchema = zod.object({
  firstname: firstnameSchema,
  lastname: lastnameSchema,
  phone: optionalPhoneSchema.optional(),
});

export const changePasswordSchema = zod
  .object({
    currentPassword: currentPasswordSchema,
    password: passwordSchema,
    passwordrepeat: zod.string().min(1, { error: "Debes confirmar tu contraseña" }),
  })
  .refine((data) => data.password === data.passwordrepeat, {
    error: "Las contraseñas no coinciden",
    path: ["passwordrepeat"],
  });

export const deleteAccountSchema = zod.object({
  currentPassword: currentPasswordSchema,
});
