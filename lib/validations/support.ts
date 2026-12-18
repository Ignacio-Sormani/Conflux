import { z as zod } from "zod";
import { DESCRIPTION_MAX_LENGTH, requiredTextSchema } from "./fields";

export const supportMessageSchema = zod.object({
  text: requiredTextSchema("El mensaje", DESCRIPTION_MAX_LENGTH),
});

export const resolutionSchema = zod.object({
  resolution: requiredTextSchema("La resolución", DESCRIPTION_MAX_LENGTH),
});
