"use server";

import { connectToDB } from "@/lib/database";
import { User } from "@/models/user";
import { requireRole } from "@/lib/auth-guard";
import { UserRole } from "@/lib/enums";
import { revalidatePath } from "next/cache";

import { ActionResponse } from "./types";

export async function toggleUserStatus(userId: string): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }

  try {
    await connectToDB();

    const user = await User.findOne({ _id: userId });
    if (!user) {
      return { success: false, message: "Usuario no encontrado" };
    }

    const newStatus = !user.isActive;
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

  try {
    await connectToDB();

    const user = await User.findOne({ _id: id });
    if (!user) {
      return { success: false, message: "Usuario no encontrado" };
    }

    await User.findByIdAndUpdate(id, { deletedAt: new Date() });

    revalidatePath("/superadmin/users");

    return { success: true, message: "Usuario eliminado exitosamente" };
  } catch {
    return { success: false, message: "No se pudo eliminar el usuario" };
  }
}
