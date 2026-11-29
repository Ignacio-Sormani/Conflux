import { z as zod } from "zod";

export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 32;
const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 100;

// Stored and looked up in lowercase: the unique index on email is case-sensitive.
export const emailSchema = zod
  .string()
  .trim()
  .toLowerCase()
  .min(1, { message: "El email es requerido" })
  .email({ message: "El email no es válido" });

export const passwordSchema = zod
  .string()
  .min(1, { message: "La contraseña es requerida" })
  .min(PASSWORD_MIN_LENGTH, {
    message: `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres`,
  })
  .max(PASSWORD_MAX_LENGTH, {
    message: `La contraseña no puede tener más de ${PASSWORD_MAX_LENGTH} caracteres`,
  });

function nameSchema(label: string) {
  return zod
    .string()
    .trim()
    .min(1, { message: `El ${label} es requerido` })
    .min(NAME_MIN_LENGTH, {
      message: `El ${label} debe tener al menos ${NAME_MIN_LENGTH} caracteres`,
    })
    .max(NAME_MAX_LENGTH, {
      message: `El ${label} no puede tener más de ${NAME_MAX_LENGTH} caracteres`,
    });
}

export const firstnameSchema = nameSchema("nombre");
export const lastnameSchema = nameSchema("apellido");

const PHONE_FORMAT_MESSAGE = "Formato inválido. Ej: +54 11 1234-5678 o 11 12345678";

// Accepts an Argentine number with or without the country code, a leading 0 or
// separators, as long as 10 to 12 digits remain with a valid area code.
function isArgentinePhone(value: string): boolean {
  const digits = value.replace(/[\s\-()+]/g, "");
  if (!/^\d+$/.test(digits)) return false;
  const national = digits.replace(/^54/, "").replace(/^0/, "");
  return national.length >= 10 && national.length <= 12 && /^[1-9]/.test(national);
}

export const phoneSchema = zod
  .string()
  .trim()
  .min(1, { message: "El teléfono es requerido" })
  .refine(isArgentinePhone, { message: PHONE_FORMAT_MESSAGE });

export const optionalPhoneSchema = zod
  .string()
  .trim()
  .refine((value) => value === "" || isArgentinePhone(value), { message: PHONE_FORMAT_MESSAGE })
  .transform((value) => value || undefined);

export const objectIdSchema = zod
  .string()
  .regex(/^[0-9a-f]{24}$/i, { message: "Identificador inválido" });

export function getFieldError(schema: zod.ZodType, value: unknown): string | undefined {
  return schema.safeParse(value).error?.issues[0]?.message;
}
