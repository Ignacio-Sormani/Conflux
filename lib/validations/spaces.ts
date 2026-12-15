import { z as zod } from "zod";
import { SpaceCategory } from "@/lib/enums";
import { ARGENTINE_PROVINCES } from "@/lib/provinces";
import {
  objectIdSchema,
  optionalDescriptionSchema,
  packDiscountSchema,
  requiredPriceSchema,
  requiredTextSchema,
} from "./fields";

export const SPACE_NUMBER_MAX = 10;

export const spaceSchema = zod.object({
  name: requiredTextSchema("El nombre"),
  description: optionalDescriptionSchema,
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

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;
const TIME_FORMAT = /^([01]\d|2[0-3]):[0-5]\d$/;

// The administrator enters Argentine dates and times, which are always UTC-3.
function argentinaDateTime(date: string, time: string) {
  return new Date(`${date}T${time}:00-03:00`);
}

export const slotSchema = zod
  .object({
    startDate: zod.string().regex(DATE_FORMAT, { error: "La fecha de inicio es requerida" }),
    startTime: zod.string().regex(TIME_FORMAT, { error: "La hora de inicio es requerida" }),
    endDate: zod.string().regex(DATE_FORMAT, { error: "La fecha de fin es requerida" }),
    endTime: zod.string().regex(TIME_FORMAT, { error: "La hora de fin es requerida" }),
    basePrice: requiredPriceSchema("El precio base"),
  })
  .transform(({ startDate, startTime, endDate, endTime, basePrice }) => ({
    startsAt: argentinaDateTime(startDate, startTime),
    endsAt: argentinaDateTime(endDate, endTime),
    basePrice,
  }))
  .refine(({ startsAt, endsAt }) => endsAt > startsAt, {
    error: "El fin tiene que ser posterior al inicio",
    path: ["endTime"],
  });

export const serviceSchema = zod.object({
  name: requiredTextSchema("El nombre"),
  description: optionalDescriptionSchema,
  price: requiredPriceSchema("El precio"),
});

export const PACK_MIN_COMPONENTS = 2;

export const packSchema = zod.object({
  name: requiredTextSchema("El nombre del pack"),
  description: optionalDescriptionSchema,
  discount: packDiscountSchema,
  components: zod
    .array(objectIdSchema)
    .min(PACK_MIN_COMPONENTS, { error: "El pack requiere al menos dos servicios" }),
});

export const IMAGES_MAX = 10;
export const IMAGE_SIZE_MAX_MB = 4;
export const IMAGE_TYPES = ["image/jpeg", "image/png"];
export const IMAGE_ERROR = `La imagen tiene que ser JPG o PNG de hasta ${IMAGE_SIZE_MAX_MB} MB`;
export const IMAGES_MAX_REACHED = `Se alcanzó el máximo de ${IMAGES_MAX} imágenes.`;

export function isValidImage(file: File) {
  return IMAGE_TYPES.includes(file.type) && file.size > 0 && file.size <= IMAGE_SIZE_MAX_MB * 1024 * 1024;
}
