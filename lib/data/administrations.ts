import { connectToDB } from "@/lib/database";
import { UserRole } from "@/lib/enums";
import { Administration } from "@/models";
import { sanitizeAdministration, type LeanAdministration } from "@/lib/sanitize";
import { objectIdSchema } from "@/lib/validations";

export async function getAdministrations() {
  try {
    await connectToDB();

    const administrations = await Administration.find({})
      .populate({ path: "admins", select: "_id email firstname lastname isActive", match: { role: UserRole.ADMIN } })
      .sort({ createdAt: -1 })
      .lean<LeanAdministration[]>();

    return {
      success: true,
      data: administrations.map((administration) => sanitizeAdministration(administration)),
    };
  } catch {
    return { success: false, message: "Error al obtener administraciones", data: [] };
  }
}

export async function getAdministrationById(id: string) {
  if (!objectIdSchema.safeParse(id).success) {
    return { success: false, message: "Administración no encontrada", data: null };
  }

  try {
    await connectToDB();
    const administration = await Administration.findOne({ _id: id })
      .populate({ path: "admins", select: "_id email firstname lastname isActive", match: { role: UserRole.ADMIN } })
      .lean<LeanAdministration>();

    if (!administration) {
      return { success: false, message: "Administración no encontrada", data: null };
    }

    return { success: true, data: sanitizeAdministration(administration) };
  } catch {
    return { success: false, message: "Error al obtener la administración", data: null };
  }
}
