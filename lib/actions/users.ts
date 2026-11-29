"use server";

import { connectToDB } from "@/lib/database";
import { User } from "@/models/user";
import { requireRole } from "@/lib/auth-guard";
import { UserRole } from "@/lib/enums";
import { objectIdSchema } from "@/lib/validations";
import { isLastActiveAdmin, LAST_ACTIVE_ADMIN_MESSAGE } from "@/lib/administration-admins";
import { revalidatePath } from "next/cache";

import { ActionResponse } from "./types";

export async function toggleUserStatus(userId: string): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }
  if (!objectIdSchema.safeParse(userId).success) {
    return { success: false, message: "Usuario no encontrado" };
  }

  try {
    await connectToDB();

    const user = await User.findOne({ _id: userId });
    if (!user) {
      return { success: false, message: "Usuario no encontrado" };
    }

    const newStatus = !user.isActive;
    if (!newStatus && (await isLastActiveAdmin(userId))) {
      return { success: false, message: LAST_ACTIVE_ADMIN_MESSAGE };
    }

    await User.findByIdAndUpdate(userId, { isActive: newStatus });

    revalidatePath("/superadmin/users");

    return {
      success: true,
      message: newStatus ? "Usuario activado" : "Usuario desactivado",
    };
  } catch {
    return { success: false, message: "Error al cambiar estado del usuario" };
  }
}

export async function deleteUser(id: string): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }
  if (!objectIdSchema.safeParse(id).success) {
    return { success: false, message: "Usuario no encontrado" };
  }

  try {
    await connectToDB();

    const user = await User.findOne({ _id: id });
    if (!user) {
      return { success: false, message: "Usuario no encontrado" };
    }
    if (user.isActive && (await isLastActiveAdmin(id))) {
      return { success: false, message: LAST_ACTIVE_ADMIN_MESSAGE };
    }

    await User.findByIdAndUpdate(id, { deletedAt: new Date() });

    revalidatePath("/superadmin/users");

    return { success: true, message: "Usuario eliminado exitosamente" };
  } catch {
    return { success: false, message: "No se pudo eliminar el usuario" };
  }
}
