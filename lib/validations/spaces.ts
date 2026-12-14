import { z as zod } from "zod";
import { SpaceCategory } from "@/lib/enums";
import { ARGENTINE_PROVINCES } from "@/lib/provinces";
import { requiredTextSchema } from "./fields";

export const SPACE_DESCRIPTION_MAX = 1000;
export const SPACE_NUMBER_MAX = 10;

export const spaceSchema = zod.object({
  name: requiredTextSchema("El nombre"),
  description: zod
    .string()
    .trim()
    .max(SPACE_DESCRIPTION_MAX, {
      error: `La descripción no puede tener más de ${SPACE_DESCRIPTION_MAX} caracteres`,
    })
    .transform((value) => value || undefined),
  category: zod.enum(SpaceCategory, { error: "Seleccioná una categoría" }),
  // An empty field must ask for the capacity, not coerce to zero.
  capacity: zod
    .string()
    .trim()
    .min(1, { error: "Ingresá la capacidad" })
    .transform(Number)
    .pipe(
      zod
        .number({ error: "La capacidad debe ser un número entero" })
        .int({ error: "La capacidad debe ser un número entero" })
        .positive({ error: "La capacidad debe ser mayor a cero" })
    ),
  street: requiredTextSchema("La calle"),
  number: requiredTextSchema("El número", SPACE_NUMBER_MAX),
  city: requiredTextSchema("La localidad"),
  province: zod.enum(ARGENTINE_PROVINCES, { error: "Seleccioná una provincia" }),
});

export type SpaceInput = zod.infer<typeof spaceSchema>;
