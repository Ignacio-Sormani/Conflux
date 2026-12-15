"use server";

import { connectToDB } from "@/lib/database";
import { User } from "@/models";
import { requireRole } from "@/lib/auth-guard";
import { UserRole } from "@/lib/enums";
import { objectIdSchema } from "@/lib/validations";
import { isLastActiveAdmin, LAST_ACTIVE_ADMIN_MESSAGE } from "@/lib/administration-admins";
import { PENDING_ACTIVATION_MESSAGE } from "@/lib/account-check";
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
    if (user.role === UserRole.SUPERADMIN) {
      return { success: false, message: "Las cuentas de Super Admin no se desactivan" };
    }
    if (!user.isActive && !user.activatedAt) {
      return { success: false, message: PENDING_ACTIVATION_MESSAGE };
    }
    if (user.isActive && (await isLastActiveAdmin(userId))) {
      return { success: false, message: LAST_ACTIVE_ADMIN_MESSAGE };
    }

    user.isActive = !user.isActive;
    await user.save();

    revalidatePath("/superadmin/users");
    return { success: true, message: user.isActive ? "Usuario activado" : "Usuario desactivado" };
  } catch {
    return { success: false, message: "No se pudo cambiar el estado del usuario" };
  }
}
