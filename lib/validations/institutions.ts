import { z as zod } from "zod";
import { emailSchema, phoneSchema } from "./fields";

export const createInstitutionSchema = zod.object({
  name: zod
    .string()
    .min(3, { message: "El nombre debe tener al menos 3 caracteres" }),
  address: zod
    .string()
    .min(5, { message: "La dirección debe tener al menos 5 caracteres" }),
  contactPhone: phoneSchema,
  admins: zod.array(emailSchema).optional().default([]),
});
