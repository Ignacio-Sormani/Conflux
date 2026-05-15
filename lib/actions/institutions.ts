"use server";

import { connectToDB } from "@/lib/database";
import { Institution, User } from "@/models";
import { sanitizeInstitution } from "@/lib/sanitize";
import { createInstitutionSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";

import { ActionResponse } from "./types";

export async function getInstitutions() {
  try {
    await connectToDB();

    const institutions = await Institution.find({ deletedAt: null })
      .populate("admins", "_id email firstname lastname isActive")
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: institutions.map((institution) => sanitizeInstitution(institution)),
    };
  } catch (error) {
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

    const existingInstitution = await Institution.findOne({
      name,
      deletedAt: null
    });
    if (existingInstitution) {
      return {
        success: false,
        message: "Ya existe una institución con ese nombre",
      };
    }

    let adminIds: string[] = [];
    if (adminEmails && adminEmails.length > 0) {
      const adminUsers = await User.find({
        email: { $in: adminEmails },
        deletedAt: null
      });

      const foundEmails = adminUsers.map((u) => u.email);
      const notFoundEmails = adminEmails.filter(
        (e) => !foundEmails.includes(e)
      );

      if (notFoundEmails.length > 0) {
        return {
          success: false,
          message: `No se encontraron usuarios con los emails: ${notFoundEmails.join(
            ", "
          )}`,
        };
      }

      adminIds = adminUsers.map((u) => u._id.toString());
    }

    const newInstitution = new Institution({
      name,
      address,
      contactPhone,
      admins: adminIds,
    });

    await newInstitution.save();
    revalidatePath("/superadmin/institutions");

    return { success: true, message: "Institución creada exitosamente" };
  } catch (error) {
    return { success: false, message: "No se pudo crear la institución" };
  }
}

export async function getInstitutionById(id: string) {
  try {
    await connectToDB();
    const institution = await Institution.findOne({
      _id: id,
      deletedAt: null
    })
      .populate("admins", "_id email firstname lastname isActive")
      .lean();

    if (!institution) {
      return { success: false, message: "Institución no encontrada", data: null };
    }

    return { success: true, data: sanitizeInstitution(institution) };
  } catch (error) {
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
      deletedAt: null
    });
    if (existingInstitution) {
      return {
        success: false,
        message: "Ya existe otra institución con ese nombre",
      };
    }

    let adminIds: string[] = [];
    if (adminEmails && adminEmails.length > 0) {
      const adminUsers = await User.find({
        email: { $in: adminEmails },
        deletedAt: null
      });

      const foundEmails = adminUsers.map((u) => u.email);
      const notFoundEmails = adminEmails.filter(
        (e) => !foundEmails.includes(e)
      );

      if (notFoundEmails.length > 0) {
        return {
          success: false,
          message: `No se encontraron usuarios con los emails: ${notFoundEmails.join(
            ", "
          )}`,
        };
      }

      adminIds = adminUsers.map((u) => u._id.toString());
    }

    await Institution.findByIdAndUpdate(id, {
      name,
      address,
      contactPhone,
      admins: adminIds,
    });

    revalidatePath("/superadmin/institutions");

    return { success: true, message: "Institución actualizada exitosamente" };
  } catch (error) {
    return { success: false, message: "No se pudo actualizar la institución" };
  }
}

export async function toggleInstitutionStatus(id: string): Promise<ActionResponse> {
  try {
    await connectToDB();

    const institution = await Institution.findOne({ _id: id, deletedAt: null });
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
  } catch (error) {
    return { success: false, message: "No se pudo cambiar el estado" };
  }
}

export async function deleteInstitution(id: string): Promise<ActionResponse> {
  try {
    await connectToDB();

    const institution = await Institution.findOne({ _id: id, deletedAt: null });
    if (!institution) {
      return { success: false, message: "Institución no encontrada" };
    }

    await Institution.findByIdAndUpdate(id, { deletedAt: new Date() });

    revalidatePath("/superadmin/institutions");

    return { success: true, message: "Institución eliminada exitosamente" };
  } catch (error) {
    return { success: false, message: "No se pudo eliminar la institución" };
  }
}
