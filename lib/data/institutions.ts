import { connectToDB } from "@/lib/database";
import { Institution } from "@/models";
import { sanitizeInstitution, type LeanInstitution } from "@/lib/sanitize";
import { objectIdSchema } from "@/lib/validations";

export async function getInstitutions() {
  try {
    await connectToDB();

    const institutions = await Institution.find({})
      .populate("admins", "_id email firstname lastname isActive")
      .sort({ createdAt: -1 })
      .lean<LeanInstitution[]>();

    return {
      success: true,
      data: institutions.map((institution) => sanitizeInstitution(institution)),
    };
  } catch {
    return { success: false, message: "Error al obtener instituciones", data: [] };
  }
}

export async function getInstitutionById(id: string) {
  if (!objectIdSchema.safeParse(id).success) {
    return { success: false, message: "Institución no encontrada", data: null };
  }

  try {
    await connectToDB();
    const institution = await Institution.findOne({ _id: id })
      .populate("admins", "_id email firstname lastname isActive")
      .lean<LeanInstitution>();

    if (!institution) {
      return { success: false, message: "Institución no encontrada", data: null };
    }

    return { success: true, data: sanitizeInstitution(institution) };
  } catch {
    return { success: false, message: "Error al obtener la institución", data: null };
  }
}
