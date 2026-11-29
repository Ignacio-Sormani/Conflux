"use server";

import { connectToDB } from "@/lib/database";
import { Institution, User } from "@/models";
import { createInstitutionSchema, objectIdSchema } from "@/lib/validations";
import { requireRole } from "@/lib/auth-guard";
import { UserRole } from "@/lib/enums";
import { getFormFields } from "@/lib/form-fields";
import { revalidatePath } from "next/cache";

import { ActionResponse } from "./types";

const INSTITUTION_FIELDS = ["name", "address", "contactPhone"] as const;

type ResolveAdminsResult =
  | { success: true; adminIds: string[] }
  | { success: false; message: string };

async function resolveAdminIds(
  adminEmails: string[] | undefined
): Promise<ResolveAdminsResult> {
  if (!adminEmails || adminEmails.length === 0) {
    return { success: true, adminIds: [] };
  }

  const adminUsers = await User.find({
    email: { $in: adminEmails },
    role: UserRole.ADMIN,
    isActive: true,
  });
  const foundEmails = adminUsers.map((u) => u.email);
  const notFoundEmails = adminEmails.filter((e) => !foundEmails.includes(e));

  if (notFoundEmails.length > 0) {
    return {
      success: false,
      message: `No hay administradores activos con los emails: ${notFoundEmails.join(", ")}`,
    };
  }

  return { success: true, adminIds: adminUsers.map((u) => u._id.toString()) };
}

export async function createInstitution(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }

  const fields = getFormFields(formData, INSTITUTION_FIELDS);
  const admins: string[] = [];
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("admins[") && typeof value === "string" && value) {
      admins.push(value);
    }
  }

  const dataToValidate = {
    name: formData.get("name"),
    address: formData.get("address"),
    contactPhone: formData.get("contactPhone"),
    admins,
  };

  const validatedFields = createInstitutionSchema.safeParse(dataToValidate);

  if (!validatedFields.success) {
    return {
      success: false,
      message: validatedFields.error.issues[0].message,
      fields,
    };
  }

  try {
    await connectToDB();
    const {
      name,
      address,
      contactPhone,
      admins: adminEmails,
    } = validatedFields.data;

    const existingInstitution = await Institution.findOne({ name });
    if (existingInstitution) {
      return {
        success: false,
        message: "Ya existe una institución con ese nombre",
        fields,
      };
    }

    const resolvedAdmins = await resolveAdminIds(adminEmails);
    if (!resolvedAdmins.success) {
      return { ...resolvedAdmins, fields };
    }

    const newInstitution = new Institution({
      name,
      address,
      contactPhone,
      admins: resolvedAdmins.adminIds,
    });

    await newInstitution.save();
    revalidatePath("/superadmin/institutions");

    return { success: true, message: "Institución creada exitosamente" };
  } catch {
    return { success: false, message: "No se pudo crear la institución", fields };
  }
}

export async function updateInstitution(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }

  const parsedId = objectIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) {
    return { success: false, message: "Institución no encontrada" };
  }
  const id = parsedId.data;

  const fields = getFormFields(formData, INSTITUTION_FIELDS);
  const admins: string[] = [];
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("admins[") && typeof value === "string" && value) {
      admins.push(value);
    }
  }

  const dataToValidate = {
    name: formData.get("name"),
    address: formData.get("address"),
    contactPhone: formData.get("contactPhone"),
    admins,
  };

  const validatedFields = createInstitutionSchema.safeParse(dataToValidate);

  if (!validatedFields.success) {
    return {
      success: false,
      message: validatedFields.error.issues[0].message,
      fields,
    };
  }

  try {
    await connectToDB();
    const {
      name,
      address,
      contactPhone,
      admins: adminEmails,
    } = validatedFields.data;

    const existingInstitution = await Institution.findOne({
      name,
      _id: { $ne: id },
    });
    if (existingInstitution) {
      return {
        success: false,
        message: "Ya existe otra institución con ese nombre",
        fields,
      };
    }

    const resolvedAdmins = await resolveAdminIds(adminEmails);
    if (!resolvedAdmins.success) {
      return { ...resolvedAdmins, fields };
    }

    await Institution.findByIdAndUpdate(id, {
      name,
      address,
      contactPhone,
      admins: resolvedAdmins.adminIds,
    });

    revalidatePath("/superadmin/institutions");

    return { success: true, message: "Institución actualizada exitosamente" };
  } catch {
    return {
      success: false,
      message: "No se pudo actualizar la institución",
      fields,
    };
  }
}

export async function toggleInstitutionStatus(id: string): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }
  if (!objectIdSchema.safeParse(id).success) {
    return { success: false, message: "Institución no encontrada" };
  }

  try {
    await connectToDB();

    const institution = await Institution.findOne({ _id: id });
    if (!institution) {
      return { success: false, message: "Institución no encontrada" };
    }

    const newStatus = !institution.isActive;
    await Institution.findByIdAndUpdate(id, { isActive: newStatus });

    revalidatePath("/superadmin/institutions");

    return {
      success: true,
      message: newStatus ? "Institución activada" : "Institución desactivada",
    };
  } catch {
    return { success: false, message: "No se pudo cambiar el estado" };
  }
}

export async function deleteInstitution(id: string): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }
  if (!objectIdSchema.safeParse(id).success) {
    return { success: false, message: "Institución no encontrada" };
  }

  try {
    await connectToDB();

    const institution = await Institution.findOne({ _id: id });
    if (!institution) {
      return { success: false, message: "Institución no encontrada" };
    }

    await Institution.findByIdAndUpdate(id, { deletedAt: new Date() });

    revalidatePath("/superadmin/institutions");

    return { success: true, message: "Institución eliminada exitosamente" };
  } catch {
    return { success: false, message: "No se pudo eliminar la institución" };
  }
}
