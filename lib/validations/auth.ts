import { z as zod } from "zod";
import {
  emailSchema,
  firstnameSchema,
  lastnameSchema,
  optionalPhoneSchema,
  passwordSchema,
} from "./fields";

export const registerSchema = zod
  .object({
    firstname: firstnameSchema,
    lastname: lastnameSchema,
    email: emailSchema,
    phone: optionalPhoneSchema.optional(),
    password: passwordSchema,
    passwordrepeat: zod.string().min(1, { message: "Debes confirmar tu contraseña" }),
  })
  .refine((data) => data.password === data.passwordrepeat, {
    message: "Las contraseñas no coinciden",
    path: ["passwordrepeat"],
  });

// Login only checks presence: the length rule applies when a password is set,
// and accounts created under an earlier rule must still be able to sign in.
export const loginSchema = zod.object({
  email: emailSchema,
  password: zod.string().min(1, { message: "La contraseña es requerida" }),
});
