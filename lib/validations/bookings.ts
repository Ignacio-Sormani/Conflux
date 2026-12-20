import { z as zod } from "zod";
import { DESCRIPTION_MAX_LENGTH, objectIdSchema } from "./fields";

// The slot and the services and packs the client chose.
export const bookingSelectionSchema = zod.object({
  slotId: objectIdSchema,
  serviceIds: zod.array(objectIdSchema),
  packIds: zod.array(objectIdSchema),
});

export type BookingSelection = zod.infer<typeof bookingSelectionSchema>;

export const ratingSchema = zod.object({
  score: zod
    .string({ error: "La puntuación es obligatoria" })
    .min(1, { error: "La puntuación es obligatoria" })
    .transform(Number)
    .pipe(
      zod
        .number({ error: "La puntuación es obligatoria" })
        .int({ error: "La puntuación va de 1 a 5" })
        .min(1, { error: "La puntuación va de 1 a 5" })
        .max(5, { error: "La puntuación va de 1 a 5" })
    ),
  comment: zod
    .string()
    .trim()
    .max(DESCRIPTION_MAX_LENGTH, {
      error: `El comentario no puede tener más de ${DESCRIPTION_MAX_LENGTH} caracteres`,
    })
    .transform((value) => value || undefined),
});
