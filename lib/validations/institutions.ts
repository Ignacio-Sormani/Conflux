import { z as zod } from "zod";

export const createInstitutionSchema = zod.object({
  name: zod
    .string()
    .min(3, { message: "El nombre debe tener al menos 3 caracteres" }),
  address: zod
    .string()
    .min(5, { message: "La dirección debe tener al menos 5 caracteres" }),
  contactPhone: zod.string().regex(/^(\+54)?\s?\d{10}$/, {
    message: "Debe ser un número de teléfono argentino válido",
  }),
  admins: zod
    .array(zod.string().email({ message: "Debe ser un email válido" }))
    .optional()
    .default([]),
});
