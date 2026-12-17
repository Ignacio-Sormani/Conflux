"use server";

import type { Types } from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { currentSlotStatus, earliestBookableStart } from "@/lib/availability";
import type { ServiceItem } from "@/lib/data/spaces";
import { SlotStatus, UserRole } from "@/lib/enums";
import { uploadFile } from "@/lib/file-storage";
import { getFormFields } from "@/lib/form-fields";
import { isDuplicateKeyError } from "@/lib/mongo-errors";
import { buildServiceTree } from "@/lib/pricing/service-component";
import {
  fieldErrors,
  IMAGE_ERROR,
  IMAGES_MAX,
  IMAGES_MAX_REACHED,
  isValidImage,
  objectIdSchema,
  packSchema,
  serviceSchema,
  slotSchema,
  spaceSchema,
} from "@/lib/validations";
import {
  Administration,
  AvailabilitySlot,
  Image,
  Pack,
  Service,
  ServiceComponent,
  Space,
  SPACE_NAME_COLLATION,
  type IServiceComponentSchema,
} from "@/models";
import type { ActionResponse } from "./types";

const SPACE_FIELDS = ["name", "description", "category", "capacity", "street", "number", "city", "province"];
const DUPLICATE_NAME = "Ya existe un espacio con ese nombre en tu administración";
const DUPLICATE_NAME_ON_MODIFY = "Ya existe otro espacio con ese nombre en tu administración";

// The unique index is the real guard; this check gives the usual message first.
async function nameTaken(administrationId: Types.ObjectId, name: string, excludeSpaceId?: string) {
  const space = await Space.exists({
    administration: administrationId,
    name,
    ...(excludeSpaceId && { _id: { $ne: excludeSpaceId } }),
  }).collation(SPACE_NAME_COLLATION);
  return space !== null;
}

// The space page and the pages below it: edit form and configuration panels.
function revalidateSpace(spaceId: string) {
  revalidatePath("/admin/spaces");
  revalidatePath(`/admin/spaces/${spaceId}`, "layout");
  revalidatePath("/superadmin/spaces", "layout");
}

async function ownsSpace(administrationId: string, spaceId: Types.ObjectId | string) {
  return (await Space.exists({ _id: spaceId, administration: administrationId })) !== null;
}

// Registers the space active and opens its edit page, where availability,
// services and images become available. The creation is confirmed when the
// form is saved again after configuring them.
export async function createSpace(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return { success: false, message: "No autorizado" };

  const fields = getFormFields(formData, SPACE_FIELDS);
  const validated = spaceSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  let spaceId: string;
  try {
    await connectToDB();
    const administration = await Administration.findById(admin.administration).lean();
    if (!administration) return { success: false, message: "No autorizado", fields };

    if (await nameTaken(administration._id, validated.data.name)) {
      return { success: false, errors: { name: DUPLICATE_NAME }, fields };
    }

    const space = await Space.create({ ...validated.data, administration: administration._id });
    spaceId = space._id.toString();
  } catch (error) {
    if (isDuplicateKeyError(error)) return { success: false, errors: { name: DUPLICATE_NAME }, fields };
    return { success: false, message: "No se pudo crear el espacio", fields };
  }

  revalidateSpace(spaceId);
  redirect(`/admin/spaces/${spaceId}/edit?created=1`);
}

export async function modifySpace(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return { success: false, message: "No autorizado" };

  const parsedId = objectIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) return { success: false, message: "Espacio no encontrado" };
  const spaceId = parsedId.data;

  const fields = getFormFields(formData, SPACE_FIELDS);
  const validated = spaceSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    await connectToDB();
    const space = await Space.findOne({ _id: spaceId, administration: admin.administration });
    if (!space) return { success: false, message: "Espacio no encontrado", fields };

    const administration = await Administration.findById(admin.administration).lean();
    if (!administration) return { success: false, message: "No autorizado", fields };

    if (await nameTaken(administration._id, validated.data.name, spaceId)) {
      return { success: false, errors: { name: DUPLICATE_NAME_ON_MODIFY }, fields };
    }

    space.set(validated.data);
    await space.save();
  } catch (error) {
    if (isDuplicateKeyError(error)) return { success: false, errors: { name: DUPLICATE_NAME_ON_MODIFY }, fields };
    return { success: false, message: "No se pudieron guardar los cambios", fields };
  }

  // The form closes the flow: the detail confirms the creation or the changes.
  revalidateSpace(spaceId);
  redirect(`/admin/spaces/${spaceId}?saved=${formData.get("created") === "1" ? "created" : "modified"}`);
}

// An administrator changes the spaces of their administration; the Super Admin
// moderates the spaces of every administration.
async function changeSpaceStatus(spaceId: string, active: boolean): Promise<ActionResponse> {
  const user = await requireRole(UserRole.ADMIN, UserRole.SUPERADMIN);
  const isSuperadmin = user?.role === UserRole.SUPERADMIN;
  if (!user || (!isSuperadmin && !user.administration)) return { success: false, message: "No autorizado" };
  if (!objectIdSchema.safeParse(spaceId).success) return { success: false, message: "Espacio no encontrado" };

  try {
    await connectToDB();
    const space = await Space.findOne({ _id: spaceId, ...(!isSuperadmin && { administration: user.administration }) });
    if (!space) return { success: false, message: "Espacio no encontrado" };

    space.isActive = active;
    await space.save();
  } catch {
    return { success: false, message: "No se pudo cambiar el estado del espacio" };
  }

  revalidateSpace(spaceId);
  return { success: true, message: active ? "Espacio activado" : "Espacio desactivado" };
}

export async function activateSpace(spaceId: string) {
  return changeSpaceStatus(spaceId, true);
}

export async function deactivateSpace(spaceId: string) {
  return changeSpaceStatus(spaceId, false);
}

const UNAUTHORIZED: ActionResponse = { success: false, message: "No autorizado" };
const SPACE_NOT_FOUND: ActionResponse = { success: false, message: "Espacio no encontrado" };

const SLOT_FIELDS = ["startDate", "startTime", "endDate", "endTime", "basePrice"];
const SLOT_NOT_AVAILABLE = "Los slots en estado bloqueado, reservado o vencido no pueden eliminarse.";

export async function createSlot(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return UNAUTHORIZED;

  const parsedId = objectIdSchema.safeParse(formData.get("spaceId"));
  if (!parsedId.success) return SPACE_NOT_FOUND;
  const spaceId = parsedId.data;

  const fields = getFormFields(formData, SLOT_FIELDS);
  const validated = slotSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }
  const { startsAt, endsAt, basePrice } = validated.data;

  try {
    await connectToDB();
    if (!(await ownsSpace(admin.administration, spaceId))) return { ...SPACE_NOT_FOUND, fields };

    const overlapping = await AvailabilitySlot.exists({
      space: spaceId,
      startsAt: { $lt: endsAt },
      endsAt: { $gt: startsAt },
    });
    if (overlapping) {
      return { success: false, message: "Hay superposición horaria con un slot existente", fields };
    }

    await AvailabilitySlot.create({ space: spaceId, startsAt, endsAt, basePrice });
  } catch {
    return { success: false, message: "No se pudo agregar el slot", fields };
  }

  revalidateSpace(spaceId);
  return { success: true };
}

export async function checkSlotStatus(slotId: string): Promise<boolean> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration || !objectIdSchema.safeParse(slotId).success) return false;

  await connectToDB();
  const slot = await AvailabilitySlot.findById(slotId).lean();
  if (!slot || !(await ownsSpace(admin.administration, slot.space))) return false;
  return currentSlotStatus(slot) === SlotStatus.AVAILABLE;
}

export async function deleteSlot(slotId: string): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(slotId).success) return { success: false, message: "Slot no encontrado" };

  let spaceId: string;
  try {
    await connectToDB();
    const slot = await AvailabilitySlot.findById(slotId).lean();
    if (!slot || !(await ownsSpace(admin.administration, slot.space))) {
      return { success: false, message: "Slot no encontrado" };
    }
    spaceId = slot.space.toString();

    // A client may have blocked the slot, or it may have expired, since it was checked.
    const deleted = await AvailabilitySlot.updateOne(
      { _id: slotId, status: SlotStatus.AVAILABLE, startsAt: { $gt: earliestBookableStart() } },
      { deletedAt: new Date() }
    );
    if (deleted.modifiedCount === 0) return { success: false, message: SLOT_NOT_AVAILABLE };
  } catch {
    return { success: false, message: "No se pudo eliminar el slot" };
  }

  revalidateSpace(spaceId);
  return { success: true };
}

const SERVICE_FIELDS = ["name", "description", "price"];

export async function createService(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return UNAUTHORIZED;

  const parsedId = objectIdSchema.safeParse(formData.get("spaceId"));
  if (!parsedId.success) return SPACE_NOT_FOUND;
  const spaceId = parsedId.data;

  const fields = getFormFields(formData, SERVICE_FIELDS);
  const validated = serviceSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    await connectToDB();
    if (!(await ownsSpace(admin.administration, spaceId))) return { ...SPACE_NOT_FOUND, fields };
    await Service.create({ ...validated.data, space: spaceId });
  } catch {
    return { success: false, message: "No se pudo agregar el servicio", fields };
  }

  revalidateSpace(spaceId);
  return { success: true };
}

export async function modifyService(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return UNAUTHORIZED;

  const parsedId = objectIdSchema.safeParse(formData.get("serviceId"));
  if (!parsedId.success) return { success: false, message: "Servicio no encontrado" };

  const fields = getFormFields(formData, SERVICE_FIELDS);
  const validated = serviceSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  let spaceId: string;
  try {
    await connectToDB();
    const service = await Service.findById(parsedId.data);
    if (!service || !(await ownsSpace(admin.administration, service.space))) {
      return { success: false, message: "Servicio no encontrado", fields };
    }
    spaceId = service.space.toString();

    service.set({ ...validated.data, description: validated.data.description ?? null });
    await service.save();
  } catch {
    return { success: false, message: "No se pudieron guardar los cambios", fields };
  }

  revalidateSpace(spaceId);
  return { success: true };
}

// The names of the packs that include the service; it cannot be deleted while there is one.
export async function checkServiceInPack(serviceId: string): Promise<string[] | null> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration || !objectIdSchema.safeParse(serviceId).success) return null;

  await connectToDB();
  const service = await Service.findById(serviceId).lean();
  if (!service || !(await ownsSpace(admin.administration, service.space))) return null;

  const packs = await Pack.find({ components: serviceId }).select("name").collation({ locale: "es" }).sort({ name: 1 }).lean();
  return packs.map((pack) => pack.name);
}

export async function deleteService(serviceId: string): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(serviceId).success) return { success: false, message: "Servicio no encontrado" };

  let spaceId: string;
  try {
    await connectToDB();
    const service = await Service.findById(serviceId);
    if (!service || !(await ownsSpace(admin.administration, service.space))) {
      return { success: false, message: "Servicio no encontrado" };
    }
    spaceId = service.space.toString();

    // A pack may have taken the service since it was checked.
    if (await Pack.exists({ components: serviceId })) {
      return { success: false, message: "No se puede eliminar el servicio" };
    }

    service.deletedAt = new Date();
    await service.save();
  } catch {
    return { success: false, message: "No se pudo eliminar el servicio" };
  }

  revalidateSpace(spaceId);
  return { success: true };
}

// The services a pack can group: the individual services of the space.
export async function getAvailableServices(spaceId: string): Promise<ServiceItem[] | null> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration || !objectIdSchema.safeParse(spaceId).success) return null;

  await connectToDB();
  if (!(await ownsSpace(admin.administration, spaceId))) return null;

  const services = await Service.find({ space: spaceId }).collation({ locale: "es" }).sort({ name: 1 }).lean();
  return services.map((service) => ({
    id: service._id.toString(),
    name: service.name,
    description: service.description,
    price: service.price,
  }));
}

// The price of a pack with these services and discount, from the Composite.
export async function calculatePackPreview(componentIds: string[], discount: number): Promise<number | null> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return null;

  const validated = packSchema.pick({ components: true, discount: true }).safeParse({ components: componentIds, discount });
  if (!validated.success) return null;

  await connectToDB();
  // A pack offers only individual services, so a pack among the ids is rejected below.
  const components = await ServiceComponent.find({ _id: { $in: validated.data.components } }).lean<
    (IServiceComponentSchema & { _id: Types.ObjectId; price?: number })[]
  >();
  const services = components.flatMap((component) =>
    component.kind === "Service" && component.price !== undefined ? [{ ...component, price: component.price }] : []
  );
  const spaceIds = new Set(services.map((service) => service.space.toString()));
  if (services.length !== validated.data.components.length || spaceIds.size !== 1) return null;
  if (!(await ownsSpace(admin.administration, [...spaceIds][0]))) return null;

  const tree = buildServiceTree(
    services.map((service) => ({ id: service._id.toString(), name: service.name, price: service.price })),
    [{ id: "preview", name: "", discount: validated.data.discount, componentIds: validated.data.components }]
  );
  return tree.get("preview")?.calculatePrice().round(2).toNumber() ?? null;
}

const PACK_FIELDS = ["name", "description", "discount"];

function readPack(formData: FormData) {
  const fields = getFormFields(formData, PACK_FIELDS);
  const components = formData.getAll("components").filter((value) => typeof value === "string");
  return { fields, validated: packSchema.safeParse({ ...fields, components }) };
}

// The pack only groups services of its own space.
async function areServicesOfSpace(componentIds: string[], spaceId: Types.ObjectId | string) {
  const count = await Service.countDocuments({ _id: { $in: componentIds }, space: spaceId });
  return count === componentIds.length;
}

export async function registerPack(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return UNAUTHORIZED;

  const parsedId = objectIdSchema.safeParse(formData.get("spaceId"));
  if (!parsedId.success) return SPACE_NOT_FOUND;
  const spaceId = parsedId.data;

  const { fields, validated } = readPack(formData);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    await connectToDB();
    if (!(await ownsSpace(admin.administration, spaceId))) return { ...SPACE_NOT_FOUND, fields };
    if (!(await areServicesOfSpace(validated.data.components, spaceId))) {
      return { success: false, message: "No se pudo crear el pack", fields };
    }
    await Pack.create({ ...validated.data, space: spaceId });
  } catch {
    return { success: false, message: "No se pudo crear el pack", fields };
  }

  revalidateSpace(spaceId);
  return { success: true };
}

export async function registerPackChanges(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return UNAUTHORIZED;

  const parsedId = objectIdSchema.safeParse(formData.get("packId"));
  if (!parsedId.success) return { success: false, message: "Pack no encontrado" };

  const { fields, validated } = readPack(formData);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  let spaceId: string;
  try {
    await connectToDB();
    const pack = await Pack.findById(parsedId.data);
    if (!pack || !(await ownsSpace(admin.administration, pack.space))) {
      return { success: false, message: "Pack no encontrado", fields };
    }
    spaceId = pack.space.toString();
    if (!(await areServicesOfSpace(validated.data.components, pack.space))) {
      return { success: false, message: "No se pudieron guardar los cambios", fields };
    }

    pack.set({ ...validated.data, description: validated.data.description ?? null });
    await pack.save();
  } catch {
    return { success: false, message: "No se pudieron guardar los cambios", fields };
  }

  revalidateSpace(spaceId);
  return { success: true };
}

export async function deletePack(packId: string): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(packId).success) return { success: false, message: "Pack no encontrado" };

  let spaceId: string;
  try {
    await connectToDB();
    const pack = await Pack.findById(packId);
    if (!pack || !(await ownsSpace(admin.administration, pack.space))) {
      return { success: false, message: "Pack no encontrado" };
    }
    spaceId = pack.space.toString();

    pack.deletedAt = new Date();
    await pack.save();
  } catch {
    return { success: false, message: "No se pudo eliminar el pack" };
  }

  revalidateSpace(spaceId);
  return { success: true };
}

// The first bytes tell a real JPG or PNG apart from another file with that extension.
async function hasImageSignature(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  return isJpg || isPng;
}

// Added at the end of the gallery.
export async function uploadImage(spaceId: string, formData: FormData): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(spaceId).success) return SPACE_NOT_FOUND;

  const file = formData.get("image");
  if (!(file instanceof File) || !isValidImage(file) || !(await hasImageSignature(file))) {
    return { success: false, message: IMAGE_ERROR };
  }

  try {
    await connectToDB();
    if (!(await ownsSpace(admin.administration, spaceId))) return SPACE_NOT_FOUND;
    if ((await Image.countDocuments({ space: spaceId })) >= IMAGES_MAX) {
      return { success: false, message: IMAGES_MAX_REACHED };
    }

    const last = await Image.findOne({ space: spaceId }).sort({ order: -1 }).select("order").lean();
    const url = await uploadFile(file, `spaces/${spaceId}`);
    await Image.create({ space: spaceId, url, order: (last?.order ?? -1) + 1 });
  } catch {
    return { success: false, message: "No se pudo cargar la imagen" };
  }

  revalidateSpace(spaceId);
  return { success: true };
}

export async function reorderImages(spaceId: string, newOrder: string[]): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(spaceId).success) return SPACE_NOT_FOUND;

  try {
    await connectToDB();
    if (!(await ownsSpace(admin.administration, spaceId))) return SPACE_NOT_FOUND;

    // The new order has to name each image of the space once.
    const images = await Image.find({ space: spaceId }).select("_id").lean();
    const current = new Set(images.map((image) => image._id.toString()));
    if (newOrder.length !== current.size || new Set(newOrder).size !== current.size || !newOrder.every((id) => current.has(id))) {
      return { success: false, message: "No se pudo actualizar el orden" };
    }

    await Image.bulkWrite(
      newOrder.map((id, order) => ({ updateOne: { filter: { _id: id, space: spaceId }, update: { order } } }))
    );
  } catch {
    return { success: false, message: "No se pudo actualizar el orden" };
  }

  revalidateSpace(spaceId);
  return { success: true };
}

export async function deleteImage(imageId: string): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(imageId).success) return { success: false, message: "Imagen no encontrada" };

  let spaceId: string;
  try {
    await connectToDB();
    const image = await Image.findById(imageId);
    if (!image || !(await ownsSpace(admin.administration, image.space))) {
      return { success: false, message: "Imagen no encontrada" };
    }
    spaceId = image.space.toString();

    image.deletedAt = new Date();
    await image.save();
  } catch {
    return { success: false, message: "No se pudo eliminar la imagen" };
  }

  revalidateSpace(spaceId);
  return { success: true };
}
