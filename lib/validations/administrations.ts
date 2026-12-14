import { z as zod } from "zod";
import { emailSchema, firstnameSchema, lastnameSchema, phoneSchema } from "./fields";

const administrationFields = {
  name: zod
    .string()
    .min(3, { error: "El nombre debe tener al menos 3 caracteres" }),
  address: zod
    .string()
    .min(5, { error: "La dirección debe tener al menos 5 caracteres" }),
  phone: phoneSchema,
};

export const createAdministrationSchema = zod.object({
  ...administrationFields,
  adminFirstname: firstnameSchema,
  adminLastname: lastnameSchema,
  adminEmail: emailSchema,
});

export const updateAdministrationSchema = zod.object({
  ...administrationFields,
  admins: zod.array(emailSchema).optional().default([]),
});
