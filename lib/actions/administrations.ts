"use server";

import type { Types } from "mongoose";
import { connectToDB } from "@/lib/database";
import { Administration, User } from "@/models";
import { createAdministrationSchema, objectIdSchema } from "@/lib/validations";
import { requireRole } from "@/lib/auth-guard";
import { UserRole } from "@/lib/enums";
import { getFormFields } from "@/lib/form-fields";
import { revalidatePath } from "next/cache";

import { ActionResponse } from "./types";

const ADMINISTRATION_FIELDS = ["name", "address", "phone"] as const;

type ResolveAdminsResult =
  | { success: true; adminIds: Types.ObjectId[] }
  | { success: false; message: string };

// An administrator belongs to a single administration, so one already linked
// to another administration cannot be added.
async function resolveAdminIds(
  adminEmails: string[],
  administrationId?: string
): Promise<ResolveAdminsResult> {
  if (adminEmails.length === 0) {
    return { success: true, adminIds: [] };
  }

  const adminUsers = await User.find({
    email: { $in: adminEmails },
    role: UserRole.ADMIN,
    isActive: true,
  })
    .select("email administration")
    .lean();
  const foundEmails = adminUsers.map((u) => u.email);
  const notFoundEmails = adminEmails.filter((e) => !foundEmails.includes(e));

  if (notFoundEmails.length > 0) {
    return {
      success: false,
      message: `No hay administradores activos con los emails: ${notFoundEmails.join(", ")}`,
    };
  }

  const linkedElsewhere = adminUsers.filter(
    (u) => u.administration && u.administration.toString() !== administrationId
  );
  if (linkedElsewhere.length > 0) {
    return {
      success: false,
      message: `Estos administradores ya pertenecen a otra administración: ${linkedElsewhere
        .map((u) => u.email)
        .join(", ")}`,
    };
  }

  return { success: true, adminIds: adminUsers.map((u) => u._id) };
}

function readFormData(formData: FormData) {
  const admins: string[] = [];
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("admins[") && typeof value === "string" && value) {
      admins.push(value);
    }
  }

  return {
    fields: getFormFields(formData, ADMINISTRATION_FIELDS),
    validated: createAdministrationSchema.safeParse({
      name: formData.get("name"),
      address: formData.get("address"),
      phone: formData.get("phone"),
      admins,
    }),
  };
}

export async function createAdministration(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }

  const { fields, validated } = readFormData(formData);
  if (!validated.success) {
    return { success: false, message: validated.error.issues[0].message, fields };
  }

  try {
    await connectToDB();
    const { name, address, phone, admins: adminEmails } = validated.data;

    const existingAdministration = await Administration.findOne({ name });
    if (existingAdministration) {
      return {
        success: false,
        message: "Ya existe una administración con ese nombre",
        fields,
      };
    }

    const resolvedAdmins = await resolveAdminIds(adminEmails);
    if (!resolvedAdmins.success) {
      return { ...resolvedAdmins, fields };
    }

    const administration = await Administration.create({ name, address, phone });
    await User.updateMany(
      { _id: { $in: resolvedAdmins.adminIds } },
      { administration: administration._id }
    );

    revalidatePath("/superadmin/administrations");

    return { success: true, message: "Administración creada exitosamente" };
  } catch {
    return { success: false, message: "No se pudo crear la administración", fields };
  }
}

export async function updateAdministration(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }

  const parsedId = objectIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) {
    return { success: false, message: "Administración no encontrada" };
  }
  const id = parsedId.data;

  const { fields, validated } = readFormData(formData);
  if (!validated.success) {
    return { success: false, message: validated.error.issues[0].message, fields };
  }

  try {
    await connectToDB();
    const { name, address, phone, admins: adminEmails } = validated.data;

    const existingAdministration = await Administration.findOne({
      name,
      _id: { $ne: id },
    });
    if (existingAdministration) {
      return {
        success: false,
        message: "Ya existe otra administración con ese nombre",
        fields,
      };
    }

    const resolvedAdmins = await resolveAdminIds(adminEmails, id);
    if (!resolvedAdmins.success) {
      return { ...resolvedAdmins, fields };
    }

    await Administration.findByIdAndUpdate(id, { name, address, phone });
    await User.updateMany(
      { administration: id, _id: { $nin: resolvedAdmins.adminIds } },
      { $unset: { administration: 1 } }
    );
    await User.updateMany(
      { _id: { $in: resolvedAdmins.adminIds } },
      { administration: id }
    );

    revalidatePath("/superadmin/administrations");

    return { success: true, message: "Administración actualizada exitosamente" };
  } catch {
    return {
      success: false,
      message: "No se pudo actualizar la administración",
      fields,
    };
  }
}

export async function toggleAdministrationStatus(id: string): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }
  if (!objectIdSchema.safeParse(id).success) {
    return { success: false, message: "Administración no encontrada" };
  }

  try {
    await connectToDB();

    const administration = await Administration.findOne({ _id: id });
    if (!administration) {
      return { success: false, message: "Administración no encontrada" };
    }

    const newStatus = !administration.isActive;
    await Administration.findByIdAndUpdate(id, { isActive: newStatus });

    revalidatePath("/superadmin/administrations");

    return {
      success: true,
      message: newStatus ? "Administración activada" : "Administración desactivada",
    };
  } catch {
    return { success: false, message: "No se pudo cambiar el estado" };
  }
}

export async function deleteAdministration(id: string): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }
  if (!objectIdSchema.safeParse(id).success) {
    return { success: false, message: "Administración no encontrada" };
  }

  try {
    await connectToDB();

    const administration = await Administration.findOne({ _id: id });
    if (!administration) {
      return { success: false, message: "Administración no encontrada" };
    }

    await Administration.findByIdAndUpdate(id, { deletedAt: new Date() });

    revalidatePath("/superadmin/administrations");

    return { success: true, message: "Administración eliminada exitosamente" };
  } catch {
    return { success: false, message: "No se pudo eliminar la administración" };
  }
}
