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
    passwordrepeat: zod.string().min(1, { error: "Debes confirmar tu contraseña" }),
  })
  .refine((data) => data.password === data.passwordrepeat, {
    error: "Las contraseñas no coinciden",
    path: ["passwordrepeat"],
  });

export const verificationCodeSchema = zod
  .string()
  .regex(/^\d{6}$/, { error: "El código debe tener 6 dígitos" });

export const activateAccountSchema = zod.object({
  email: emailSchema,
  code: verificationCodeSchema,
});

// The designated administrator has no password yet and sets it on activation.
export const newPasswordSchema = zod
  .object({
    password: passwordSchema,
    passwordrepeat: zod.string().min(1, { error: "Debes confirmar tu contraseña" }),
  })
  .refine((data) => data.password === data.passwordrepeat, {
    error: "Las contraseñas no coinciden",
    path: ["passwordrepeat"],
  });

export const resetPasswordSchema = zod.object({
  email: emailSchema,
  code: verificationCodeSchema,
  password: passwordSchema,
});

// Login only checks presence: the length rule applies when a password is set,
// and accounts created under an earlier rule must still be able to sign in.
export const loginSchema = zod.object({
  email: emailSchema,
  password: zod.string().min(1, { error: "La contraseña es requerida" }),
});
