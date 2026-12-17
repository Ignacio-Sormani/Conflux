import { z as zod } from "zod";

export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 32;
export const TEXT_MAX_LENGTH = 100;

// Stored and looked up in lowercase: the unique index on email is case-sensitive.
export const emailSchema = zod
  .string()
  .trim()
  .toLowerCase()
  .min(1, { error: "El email es requerido" })
  .pipe(zod.email({ error: "El email no es válido" }));

export const passwordSchema = zod
  .string()
  .min(1, { error: "La contraseña es requerida" })
  .min(PASSWORD_MIN_LENGTH, {
    error: `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres`,
  })
  .max(PASSWORD_MAX_LENGTH, {
    error: `La contraseña no puede tener más de ${PASSWORD_MAX_LENGTH} caracteres`,
  });

export const firstnameSchema = requiredTextSchema("El nombre");
export const lastnameSchema = requiredTextSchema("El apellido");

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
  .min(1, { error: "El teléfono es requerido" })
  .refine(isArgentinePhone, { error: PHONE_FORMAT_MESSAGE });

export const optionalPhoneSchema = zod
  .string()
  .trim()
  .refine((value) => value === "" || isArgentinePhone(value), { error: PHONE_FORMAT_MESSAGE })
  .transform((value) => value || undefined);

export const objectIdSchema = zod
  .string()
  .regex(/^[0-9a-f]{24}$/i, { error: "Identificador inválido" });

export const positiveAmountSchema = zod.coerce
  .number({ error: "Ingresá un monto válido" })
  .positive({ error: "El monto debe ser mayor a cero" });

export const positiveIntegerSchema = zod.coerce
  .number({ error: "Ingresá un número válido" })
  .int({ error: "Debe ser un número entero" })
  .positive({ error: "Debe ser mayor a cero" });

export const PACK_DISCOUNT_MAX = 50;

export const packDiscountSchema = zod.coerce
  .number({ error: "Ingresá un descuento válido" })
  .min(0, { error: "El descuento no puede ser negativo" })
  .max(PACK_DISCOUNT_MAX, {
    error: `El descuento no puede superar el ${PACK_DISCOUNT_MAX}%`,
  });

export const scoreSchema = zod.coerce
  .number({ error: "Seleccioná un puntaje" })
  .int({ error: "Seleccioná un puntaje" })
  .min(1, { error: "El puntaje va de 1 a 5" })
  .max(5, { error: "El puntaje va de 1 a 5" });

// A missing field must not coerce to 1970, so the text is required first.
export const dateTimeSchema = zod
  .string({ error: "La fecha es requerida" })
  .min(1, { error: "La fecha es requerida" })
  .pipe(zod.coerce.date({ error: "Ingresá una fecha válida" }));

export const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_FORMAT = /^([01]\d|2[0-3]):[0-5]\d$/;

// Dates and times are entered in Argentina, which is always UTC-3.
export function argentinaDateTime(date: string, time: string) {
  return new Date(`${date}T${time}:00-03:00`);
}

const PAGE_SIZE_DEFAULT = 20;
const PAGE_SIZE_MAX = 100;

// Read from the query string, so invalid values fall back to the defaults
// instead of failing the page.
export const paginationSchema = zod.object({
  page: zod.coerce.number().int().min(1).catch(1),
  pageSize: zod.coerce.number().int().min(1).max(PAGE_SIZE_MAX).catch(PAGE_SIZE_DEFAULT),
});

export function getFieldError(schema: zod.ZodType, value: unknown): string | undefined {
  return schema.safeParse(value).error?.issues[0]?.message;
}

// A required text with the length limit every stored text has.
export function requiredTextSchema(label: string, max = TEXT_MAX_LENGTH) {
  return zod
    .string()
    .trim()
    .min(1, { error: `${label} es requerido` })
    .max(max, { error: `${label} no puede tener más de ${max} caracteres` });
}

export const DESCRIPTION_MAX_LENGTH = 1000;

export const optionalDescriptionSchema = zod
  .string()
  .trim()
  .max(DESCRIPTION_MAX_LENGTH, {
    error: `La descripción no puede tener más de ${DESCRIPTION_MAX_LENGTH} caracteres`,
  })
  .transform((value) => value || undefined);

// An empty field must ask for the amount, not coerce to zero.
export function requiredPriceSchema(label: string) {
  return zod
    .string()
    .trim()
    .min(1, { error: `${label} es requerido` })
    .transform(Number)
    .pipe(
      zod
        .number({ error: "Ingresá un monto válido" })
        .positive({ error: `${label} debe ser mayor a cero` })
    );
}

// The first message of each field, to show it under that field.
export function fieldErrors(error: zod.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0]);
    errors[field] ??= issue.message;
  }
  return errors;
}

// The form validates itself before calling its action; the action validates again.
export function formErrors(schema: zod.ZodType, form: HTMLFormElement): Record<string, string> {
  const result = schema.safeParse(Object.fromEntries(new FormData(form)));
  return result.success ? {} : fieldErrors(result.error);
}
