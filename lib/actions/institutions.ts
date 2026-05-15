"use server";

import { connectToDB } from "@/lib/database";
import { Institution, User } from "@/models";
import { sanitizeInstitution } from "@/lib/sanitize";
import { createInstitutionSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";

export type Response = { success: boolean; message?: string };

export async function getInstitutions() {
  try {
    await connectToDB();

    const institutions = await Institution.find()
      .populate("admins", "_id email firstname lastname isActive")
      .lean()
      .exec();

    const result = {
      data: institutions.map((institution) => sanitizeInstitution(institution)),
    };

    return result;
  } catch (error) {
    return { data: [] };
  }
}

export const createInstitution = async (
  prevState: unknown,
  formData: FormData
): Promise<Response> => {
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

    let adminIds: string[] = [];
    if (adminEmails && adminEmails.length > 0) {
      const adminUsers = await User.find({ email: { $in: adminEmails } });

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
  } catch (err) {
    console.error("Error al crear institución:", err);
    return { success: false, message: "No se pudo crear la institución" };
  }
};

export async function getInstitutionById(id: string) {
  try {
    await connectToDB();
    const institution = await Institution.findById(id)
      .populate("admins", "_id email firstname lastname isActive")
      .lean()
      .exec();

    if (!institution) {
      return { data: null, error: "Institución no encontrada" };
    }

    return { data: sanitizeInstitution(institution) };
  } catch (error) {
    console.error("Error fetching institution:", error);
    return { data: null, error: "Error al obtener la institución" };
  }
}

export const updateInstitution = async (
  prevState: unknown,
  formData: FormData
): Promise<Response> => {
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

    let adminIds: string[] = [];
    if (adminEmails && adminEmails.length > 0) {
      const adminUsers = await User.find({ email: { $in: adminEmails } });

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
  } catch (err) {
    console.error("Error al actualizar institución:", err);
    return { success: false, message: "No se pudo actualizar la institución" };
  }
};

export async function toggleInstitutionStatus(id: string): Promise<Response> {
  try {
    await connectToDB();

    const institution = await Institution.findById(id);
    if (!institution) {
      return { success: false, message: "Institución no encontrada" };
    }

    institution.isActive = !institution.isActive;
    await institution.save();

    revalidatePath("/superadmin/institutions");

    return {
      success: true,
      message: institution.isActive
        ? "Institución habilitada"
        : "Institución deshabilitada",
    };
  } catch (err) {
    console.error("Error al cambiar estado de institución:", err);
    return { success: false, message: "No se pudo cambiar el estado" };
  }
}
