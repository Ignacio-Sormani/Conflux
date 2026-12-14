import { z as zod } from "zod";
import { emailSchema, firstnameSchema, lastnameSchema, phoneSchema, requiredTextSchema } from "./fields";

const administrationFields = {
  name: requiredTextSchema("El nombre"),
  address: requiredTextSchema("La dirección"),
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
