"use server";

import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PENDING_ACTIVATION_MESSAGE } from "@/lib/account-check";
import { ACTIVATION_REQUIREMENTS } from "@/lib/administration-activation";
import { isLastActiveAdmin, LAST_ACTIVE_ADMIN_MESSAGE } from "@/lib/administration-admins";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { sendEmail } from "@/lib/email";
import { UserRole } from "@/lib/enums";
import { getFormFields } from "@/lib/form-fields";
import { duplicateKeyField, isDuplicateKeyError } from "@/lib/mongo-errors";
import {
  administrationSchema,
  createAdministrationSchema,
  fieldErrors,
  newAdministratorSchema,
  objectIdSchema,
} from "@/lib/validations";
import { getVerificationCode } from "@/lib/verification-code";
import { Administration, User } from "@/models";
import type { ActionResponse } from "./types";

const UNAUTHORIZED: ActionResponse = { success: false, message: "No autorizado" };
const ADMINISTRATION_FIELDS = ["name", "address", "phone"];
const CREATE_FIELDS = [...ADMINISTRATION_FIELDS, "adminFirstname", "adminLastname", "adminEmail"];
const ADMINISTRATOR_FIELDS = ["firstname", "lastname", "email"];
const DUPLICATE_ADMINISTRATION_NAME = "Ya existe otra administración con ese nombre";
const DUPLICATE_EMAIL = "Ya existe un usuario con ese email";

function revalidateAdministration(administrationId: string) {
  revalidatePath("/admin/administration");
  revalidatePath("/superadmin/administrations", "layout");
  revalidatePath("/superadmin/users");
  revalidatePath(`/superadmin/administrations/${administrationId}`);
}

// The administration a user manages: an administrator, their own; the Super
// Admin, the one requested.
async function managedAdministration(requestedId: FormDataEntryValue | null) {
  const user = await requireRole(UserRole.ADMIN, UserRole.SUPERADMIN);
  if (!user) return null;
  if (user.role === UserRole.SUPERADMIN) {
    const parsed = objectIdSchema.safeParse(requestedId);
    return parsed.success ? { user, administrationId: parsed.data } : null;
  }
  return user.administration ? { user, administrationId: user.administration } : null;
}

// The administration and its designated administrator are both created
// inactive: the administrator activates the account with the emailed code, and
// the administration becomes active once its payment account is linked.
export async function createAdministration(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) return UNAUTHORIZED;

  const fields = getFormFields(formData, CREATE_FIELDS);
  const validated = createAdministrationSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }
  const { name, address, phone, adminFirstname, adminLastname, adminEmail } = validated.data;

  let administrationId: string;
  try {
    await connectToDB();
    if (await Administration.exists({ name })) {
      return { success: false, errors: { name: DUPLICATE_ADMINISTRATION_NAME }, fields };
    }
    if (await User.exists({ email: adminEmail })) {
      return { success: false, errors: { adminEmail: DUPLICATE_EMAIL }, fields };
    }

    // Both are saved or neither is: an administration never exists without
    // its designated administrator.
    const session = await mongoose.startSession();
    try {
      administrationId = await session.withTransaction(async () => {
        const [administration] = await Administration.create([{ name, address, phone }], { session });
        await User.create(
          [
            {
              firstname: adminFirstname,
              lastname: adminLastname,
              email: adminEmail,
              role: UserRole.ADMIN,
              isActive: false,
              administration: administration._id,
            },
          ],
          { session }
        );
        return administration._id.toString();
      });
    } finally {
      await session.endSession();
    }
  } catch (error) {
    const field = duplicateKeyField(error);
    if (field === "name") return { success: false, errors: { name: DUPLICATE_ADMINISTRATION_NAME }, fields };
    if (field === "email") return { success: false, errors: { adminEmail: DUPLICATE_EMAIL }, fields };
    return { success: false, message: "No se pudo crear la administración", fields };
  }

  await sendEmail({
    to: adminEmail,
    subject: "Activá la cuenta de tu administración",
    text: `Se dio de alta ${name} en Conflux. Activá tu cuenta en /activate con tu email y el código ${getVerificationCode()}.`,
  });

  revalidateAdministration(administrationId);
  redirect(`/superadmin/administrations/${administrationId}?saved=created`);
}

// The data of the administration: by its administrators (Mi Administración) or by the Super Admin.
export async function modifyAdministration(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const managed = await managedAdministration(formData.get("administrationId"));
  if (!managed) return UNAUTHORIZED;

  const fields = getFormFields(formData, ADMINISTRATION_FIELDS);
  const validated = administrationSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    await connectToDB();
    const administration = await Administration.findById(managed.administrationId);
    if (!administration) return { success: false, message: "Administración no encontrada", fields };

    const nameTaken = await Administration.exists({ name: validated.data.name, _id: { $ne: administration._id } });
    if (nameTaken) return { success: false, errors: { name: DUPLICATE_ADMINISTRATION_NAME }, fields };

    administration.set(validated.data);
    await administration.save();
  } catch (error) {
    if (isDuplicateKeyError(error)) return { success: false, errors: { name: DUPLICATE_ADMINISTRATION_NAME }, fields };
    return { success: false, message: "No se pudieron guardar los cambios", fields };
  }

  revalidateAdministration(managed.administrationId);
  return { success: true, message: "Cambios guardados", fields };
}

// The administration becomes active once its payment account is linked.
export async function linkPaymentAccount(): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return UNAUTHORIZED;

  try {
    await connectToDB();
    const administration = await Administration.findById(admin.administration);
    if (!administration) return UNAUTHORIZED;

    //! Link the account with the Mercado Pago authorization flow and store its token; this mock stores a test authorization
    administration.linkedPaymentAccount = `MOCK-${randomUUID()}`;
    administration.isActive = true;
    await administration.save();
  } catch {
    return { success: false, message: "No se pudo vincular la cuenta de cobro" };
  }

  revalidateAdministration(admin.administration);
  return { success: true, message: "Cuenta de cobro vinculada" };
}

// The Super Admin activates an administration only with an active administrator
// and its payment account linked; deactivating it hides its spaces.
async function changeAdministrationStatus(administrationId: string, active: boolean): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(administrationId).success) {
    return { success: false, message: "Administración no encontrada" };
  }

  try {
    await connectToDB();
    const administration = await Administration.findById(administrationId);
    if (!administration) return { success: false, message: "Administración no encontrada" };

    if (active) {
      const hasActiveAdmin = await User.exists({
        administration: administration._id,
        role: UserRole.ADMIN,
        isActive: true,
        activatedAt: { $ne: null },
      });
      if (!administration.linkedPaymentAccount || !hasActiveAdmin) {
        return { success: false, message: ACTIVATION_REQUIREMENTS };
      }
    }

    administration.isActive = active;
    await administration.save();
  } catch {
    return { success: false, message: "No se pudo cambiar el estado de la administración" };
  }

  revalidateAdministration(administrationId);
  revalidatePath("/superadmin/spaces", "layout");
  return { success: true, message: active ? "Administración activada" : "Administración desactivada" };
}

export async function activateAdministration(administrationId: string) {
  return changeAdministrationStatus(administrationId, true);
}

export async function deactivateAdministration(administrationId: string) {
  return changeAdministrationStatus(administrationId, false);
}

// The new administrator is created inactive and activates the account with the emailed code.
export async function addAdministrator(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const managed = await managedAdministration(formData.get("administrationId"));
  if (!managed) return UNAUTHORIZED;

  const fields = getFormFields(formData, ADMINISTRATOR_FIELDS);
  const validated = newAdministratorSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }
  const { firstname, lastname, email } = validated.data;

  let administrationName: string;
  try {
    await connectToDB();
    const administration = await Administration.findById(managed.administrationId).select("name").lean();
    if (!administration) return { success: false, message: "Administración no encontrada", fields };
    administrationName = administration.name;

    if (await User.exists({ email })) return { success: false, errors: { email: DUPLICATE_EMAIL }, fields };

    await User.create({
      firstname,
      lastname,
      email,
      role: UserRole.ADMIN,
      isActive: false,
      administration: administration._id,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) return { success: false, errors: { email: DUPLICATE_EMAIL }, fields };
    return { success: false, message: "No se pudo agregar el administrador", fields };
  }

  await sendEmail({
    to: email,
    subject: "Activá tu cuenta de administrador",
    text: `Te sumaron como administrador de ${administrationName} en Conflux. Activá tu cuenta en /activate con tu email y el código ${getVerificationCode()}.`,
  });

  revalidateAdministration(managed.administrationId);
  return { success: true, message: "Administrador agregado" };
}

// An administrator changes the other administrators of their administration;
// the Super Admin, those of any. Nobody changes their data: each one edits
// them in their own profile.
async function changeAdministratorStatus(userId: string, active: boolean): Promise<ActionResponse> {
  const user = await requireRole(UserRole.ADMIN, UserRole.SUPERADMIN);
  const isSuperadmin = user?.role === UserRole.SUPERADMIN;
  if (!user || (!isSuperadmin && !user.administration)) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(userId).success || userId === user.id) {
    return { success: false, message: "Administrador no encontrado" };
  }

  let administrationId: string;
  try {
    await connectToDB();
    const admin = await User.findOne({
      _id: userId,
      role: UserRole.ADMIN,
      ...(!isSuperadmin && { administration: user.administration }),
    });
    if (!admin?.administration) return { success: false, message: "Administrador no encontrado" };
    administrationId = admin.administration.toString();

    if (active && !admin.activatedAt) return { success: false, message: PENDING_ACTIVATION_MESSAGE };
    if (!active && (await isLastActiveAdmin(userId))) return { success: false, message: LAST_ACTIVE_ADMIN_MESSAGE };

    admin.isActive = active;
    await admin.save();
  } catch {
    return { success: false, message: "No se pudo cambiar el estado del administrador" };
  }

  revalidateAdministration(administrationId);
  return { success: true, message: active ? "Administrador activado" : "Administrador desactivado" };
}

export async function activateAdministrator(userId: string) {
  return changeAdministratorStatus(userId, true);
}

export async function deactivateAdministrator(userId: string) {
  return changeAdministratorStatus(userId, false);
}
