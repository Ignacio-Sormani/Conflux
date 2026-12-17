import { z as zod } from "zod";
import {
  argentinaDateTime,
  DATE_FORMAT,
  DESCRIPTION_MAX_LENGTH,
  optionalDescriptionSchema,
  requiredTextSchema,
  TEXT_MAX_LENGTH,
  TIME_FORMAT,
} from "./fields";

// What the client can still change once the date, time and place are fixed
// (a linked booking or a confirmed event).
export const eventDetailsSchema = zod.object({
  name: requiredTextSchema("El nombre"),
  description: optionalDescriptionSchema,
  // An empty field must ask for the capacity, not coerce to zero.
  maxCapacity: zod
    .string()
    .trim()
    .min(1, { error: "Ingresá la capacidad máxima" })
    .transform(Number)
    .pipe(
      zod
        .number({ error: "La capacidad máxima debe ser un número entero" })
        .int({ error: "La capacidad máxima debe ser un número entero" })
        .positive({ error: "La capacidad máxima debe ser mayor a cero" })
    ),
  pageText: zod
    .string()
    .trim()
    .max(DESCRIPTION_MAX_LENGTH, {
      error: `El texto de la página no puede tener más de ${DESCRIPTION_MAX_LENGTH} caracteres`,
    })
    .transform((value) => value || undefined),
});

// A new event created when linking a booking: the booking gives the rest.
export const linkedEventSchema = zod.object({
  name: requiredTextSchema("El nombre"),
  description: optionalDescriptionSchema,
});

export const eventSchema = eventDetailsSchema
  .extend({
    date: zod.string().regex(DATE_FORMAT, { error: "La fecha es requerida" }),
    time: zod.string().regex(TIME_FORMAT, { error: "La hora es requerida" }),
    place: zod
      .string()
      .trim()
      .max(TEXT_MAX_LENGTH, { error: `El lugar no puede tener más de ${TEXT_MAX_LENGTH} caracteres` })
      .transform((value) => value || undefined),
  })
  .transform(({ date, time, ...rest }) => ({ ...rest, date: argentinaDateTime(date, time) }));
