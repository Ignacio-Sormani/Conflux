"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { signOut, unstable_update } from "@/auth";
import { anonymizedAccount, canDeleteAccount } from "@/lib/account-deletion";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { UserRole } from "@/lib/enums";
import { getFormFields } from "@/lib/form-fields";
import { changePasswordSchema, deleteAccountSchema, profileSchema } from "@/lib/validations";
import { User } from "@/models";

import { ActionResponse } from "./types";

const ALL_ROLES = [UserRole.CLIENT, UserRole.ADMIN, UserRole.SUPERADMIN];
const PROFILE_PATHS = ["/client/profile", "/admin/profile", "/superadmin/profile"];

function revalidateProfile() {
  PROFILE_PATHS.forEach((path) => revalidatePath(path));
}

// Sensitive changes ask for the current password, so an open session left
// behind is not enough to change the password or delete the account.
async function isCurrentPassword(userId: string, password: string) {
  const user = await User.findOne({ _id: userId }).select("password");
  return !!user?.password && (await bcrypt.compare(password, user.password));
}

export async function updateProfile(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  const sessionUser = await requireRole(...ALL_ROLES);
  if (!sessionUser) return { success: false, message: "No autorizado" };

  const fields = getFormFields(formData, ["firstname", "lastname", "phone"]);
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message, fields };
  }

  const { firstname, lastname, phone } = parsed.data;
  // Only clients have a phone.
  const update =
    sessionUser.role === UserRole.CLIENT
      ? { firstname, lastname, ...(phone ? { phone } : { $unset: { phone: 1 } }) }
      : { firstname, lastname };

  try {
    await connectToDB();
    await User.updateOne({ _id: sessionUser.id }, update);
  } catch {
    return { success: false, message: "No se pudieron guardar los cambios", fields };
  }

  await unstable_update({ user: { firstname, lastname } });
  revalidateProfile();
  return { success: true, message: "Tus datos se guardaron", fields };
}

export async function changePassword(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  const sessionUser = await requireRole(...ALL_ROLES);
  if (!sessionUser) return { success: false, message: "No autorizado" };

  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  try {
    await connectToDB();
    if (!(await isCurrentPassword(sessionUser.id, parsed.data.currentPassword))) {
      return { success: false, message: "La contraseña actual no es correcta" };
    }
    await User.updateOne(
      { _id: sessionUser.id },
      { password: await bcrypt.hash(parsed.data.password, 10) }
    );
    return { success: true, message: "Tu contraseña se actualizó" };
  } catch {
    return { success: false, message: "No se pudo cambiar la contraseña" };
  }
}

export async function updateEmailNotifications(enabled: boolean): Promise<ActionResponse> {
  const sessionUser = await requireRole(...ALL_ROLES);
  if (!sessionUser) return { success: false, message: "No autorizado" };

  try {
    await connectToDB();
    await User.updateOne({ _id: sessionUser.id }, { emailNotifications: enabled === true });
    revalidateProfile();
    return {
      success: true,
      message: enabled ? "Vas a recibir los avisos por correo" : "Ya no vas a recibir avisos por correo",
    };
  } catch {
    return { success: false, message: "No se pudo guardar la preferencia" };
  }
}

export async function deleteAccount(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  const sessionUser = await requireRole(UserRole.CLIENT, UserRole.ADMIN);
  if (!sessionUser) return { success: false, message: "No autorizado" };

  const parsed = deleteAccountSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  try {
    await connectToDB();
    if (!(await isCurrentPassword(sessionUser.id, parsed.data.currentPassword))) {
      return { success: false, message: "La contraseña actual no es correcta" };
    }

    const allowed = await canDeleteAccount(sessionUser.id, sessionUser.role);
    if (!allowed.ok) return { success: false, message: allowed.reason };

    await User.updateOne({ _id: sessionUser.id }, anonymizedAccount(sessionUser.id));
    revalidatePath("/superadmin/users");
  } catch {
    return { success: false, message: "No se pudo eliminar la cuenta" };
  }

  await signOut({ redirectTo: "/" });
  return { success: true };
}
