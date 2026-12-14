"use server";

import type { Types } from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { UserRole } from "@/lib/enums";
import { getFormFields } from "@/lib/form-fields";
import { isDuplicateKeyError } from "@/lib/mongo-errors";
import { fieldErrors, objectIdSchema, spaceSchema } from "@/lib/validations";
import { Administration, Space, SPACE_NAME_COLLATION } from "@/models";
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

function revalidateSpace(spaceId: string) {
  revalidatePath("/admin/spaces");
  revalidatePath(`/admin/spaces/${spaceId}`);
  revalidatePath("/superadmin/spaces");
}

// Registers the space active and opens its edit page, where availability,
// services and images become available.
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

  revalidateSpace(spaceId);
  return { success: true, message: "Cambios guardados", fields };
}

async function changeSpaceStatus(spaceId: string, active: boolean): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return { success: false, message: "No autorizado" };
  if (!objectIdSchema.safeParse(spaceId).success) return { success: false, message: "Espacio no encontrado" };

  try {
    await connectToDB();
    const space = await Space.findOne({ _id: spaceId, administration: admin.administration });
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
