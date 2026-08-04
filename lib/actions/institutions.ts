"use server";

import { connectToDB } from "@/lib/database";
import { Institution, User } from "@/models";
import { sanitizeInstitution } from "@/lib/sanitize";
import { createInstitutionSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";

import { ActionResponse } from "./types";

// Resolves a list of admin emails to their user IDs, failing if any email
// has no matching active user. Shared by create and update flows.
type ResolveAdminsResult =
  | { success: true; adminIds: string[] }
  | { success: false; message: string };

async function resolveAdminIds(
  adminEmails: string[] | undefined
): Promise<ResolveAdminsResult> {
  if (!adminEmails || adminEmails.length === 0) {
    return { success: true, adminIds: [] };
  }

  const adminUsers = await User.find({ email: { $in: adminEmails } });
  const foundEmails = adminUsers.map((u) => u.email);
  const notFoundEmails = adminEmails.filter((e) => !foundEmails.includes(e));

  if (notFoundEmails.length > 0) {
    return {
      success: false,
      message: `No se encontraron usuarios con los emails: ${notFoundEmails.join(
        ", "
      )}`,
    };
  }

  return { success: true, adminIds: adminUsers.map((u) => u._id.toString()) };
}

export async function getInstitutions() {
  try {
    await connectToDB();

    const institutions = await Institution.find({})
      .populate("admins", "_id email firstname lastname isActive")
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: institutions.map((institution) => sanitizeInstitution(institution)),
    };
  } catch {
    return { success: false, message: "Error al obtener instituciones", data: [] };
  }
}

export async function createInstitution(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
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
    return { success: false, message: validatedFields.error.errors[0].message };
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
      };
    }

    const resolvedAdmins = await resolveAdminIds(adminEmails);
    if (!resolvedAdmins.success) {
      return resolvedAdmins;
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
    return { success: false, message: "No se pudo crear la institución" };
  }
}

export async function getInstitutionById(id: string) {
  try {
    await connectToDB();
    const institution = await Institution.findOne({ _id: id })
      .populate("admins", "_id email firstname lastname isActive")
      .lean();

    if (!institution) {
      return { success: false, message: "Institución no encontrada", data: null };
    }

    return { success: true, data: sanitizeInstitution(institution) };
  } catch {
    return { success: false, message: "Error al obtener la institución", data: null };
  }
}

export async function updateInstitution(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  const id = formData.get("id") as string;

  if (!id) {
    return { success: false, message: "ID de institución requerido" };
  }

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
    return { success: false, message: validatedFields.error.errors[0].message };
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
      };
    }

    const resolvedAdmins = await resolveAdminIds(adminEmails);
    if (!resolvedAdmins.success) {
      return resolvedAdmins;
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
    return { success: false, message: "No se pudo actualizar la institución" };
  }
}

export async function toggleInstitutionStatus(id: string): Promise<ActionResponse> {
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
      message: newStatus
        ? "Institución habilitada"
        : "Institución deshabilitada",
    };
  } catch {
    return { success: false, message: "No se pudo cambiar el estado" };
  }
}

export async function deleteInstitution(id: string): Promise<ActionResponse> {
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
