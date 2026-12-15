"use server";

import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { PENDING_ACTIVATION_MESSAGE } from "@/lib/account-check";
import { isLastActiveAdmin, LAST_ACTIVE_ADMIN_MESSAGE } from "@/lib/administration-admins";
import { connectToDB } from "@/lib/database";
import { Administration, User } from "@/models";
import {
  administrationSchema,
  createAdministrationSchema,
  fieldErrors,
  newAdministratorSchema,
  objectIdSchema,
  updateAdministrationSchema,
} from "@/lib/validations";
import { sendEmail } from "@/lib/email";
import { getVerificationCode } from "@/lib/verification-code";
import { requireRole } from "@/lib/auth-guard";
import { UserRole } from "@/lib/enums";
import { getFormFields } from "@/lib/form-fields";
import { duplicateKeyField, isDuplicateKeyError } from "@/lib/mongo-errors";
import { revalidatePath } from "next/cache";

import { ActionResponse } from "./types";

const ADMINISTRATION_FIELDS = ["name", "address", "phone"] as const;
const CREATE_FIELDS = [...ADMINISTRATION_FIELDS, "adminFirstname", "adminLastname", "adminEmail"];

// Returns the ids of the administrators, or the message explaining why they
// cannot be linked. An administrator belongs to a single administration.
async function findAdminIds(emails: string[], administrationId: string) {
  const admins = await User.find({ email: { $in: emails }, role: UserRole.ADMIN })
    .select("email administration")
    .lean();

  const missing = emails.filter((email) => !admins.some((admin) => admin.email === email));
  if (missing.length > 0) {
    return `No hay administradores con los emails: ${missing.join(", ")}`;
  }

  const linkedElsewhere = admins.filter(
    (admin) => admin.administration && admin.administration.toString() !== administrationId
  );
  if (linkedElsewhere.length > 0) {
    const emailsElsewhere = linkedElsewhere.map((admin) => admin.email).join(", ");
    return `Estos administradores ya pertenecen a otra administración: ${emailsElsewhere}`;
  }

  return admins.map((admin) => admin._id);
}

// The administration and its designated administrator are both created
// inactive: the administrator activates the account from /activate, and the
// administration becomes active once its payment account is linked.
export async function createAdministration(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }

  const fields = getFormFields(formData, CREATE_FIELDS);
  const validated = createAdministrationSchema.safeParse(Object.fromEntries(formData));
  if (!validated.success) {
    return { success: false, message: validated.error.issues[0].message, fields };
  }

  const { name, address, phone, adminFirstname, adminLastname, adminEmail } = validated.data;

  try {
    await connectToDB();

    // Both are saved or neither is: an administration never exists without
    // its designated administrator.
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        const [administration] = await Administration.create([{ name, address, phone }], {
          session,
        });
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
      });
    } finally {
      await session.endSession();
    }

    await sendEmail({
      to: adminEmail,
      subject: "Activá la cuenta de tu administración",
      text: `Se dio de alta ${name} en Conflux. Activá tu cuenta en /activate con tu email y el código ${getVerificationCode()}.`,
    });

    revalidatePath("/superadmin/administrations");

    return { success: true, message: "Administración creada exitosamente" };
  } catch (error) {
    const field = duplicateKeyField(error);
    if (field === "name") {
      return { success: false, message: "Ya existe una administración con ese nombre", fields };
    }
    if (field === "email") {
      return { success: false, message: "Ya existe un usuario con ese email", fields };
    }
    return { success: false, message: "No se pudo crear la administración", fields };
  }
}

export async function updateAdministration(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }

  const parsedId = objectIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) {
    return { success: false, message: "Administración no encontrada" };
  }
  const id = parsedId.data;

  const fields = getFormFields(formData, ADMINISTRATION_FIELDS);
  const validated = updateAdministrationSchema.safeParse({
    name: formData.get("name"),
    address: formData.get("address"),
    phone: formData.get("phone"),
    admins: formData.getAll("admins"),
  });
  if (!validated.success) {
    return { success: false, message: validated.error.issues[0].message, fields };
  }

  const { name, address, phone, admins } = validated.data;

  try {
    await connectToDB();

    const adminIds = await findAdminIds(admins, id);
    if (typeof adminIds === "string") {
      return { success: false, message: adminIds, fields };
    }

    await Administration.findByIdAndUpdate(id, { name, address, phone });
    await User.updateMany(
      { administration: id, _id: { $nin: adminIds } },
      { $unset: { administration: 1 } }
    );
    await User.updateMany({ _id: { $in: adminIds } }, { administration: id });

    revalidatePath("/superadmin/administrations");

    return { success: true, message: "Administración actualizada exitosamente" };
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return { success: false, message: "Ya existe otra administración con ese nombre", fields };
    }
    return {
      success: false,
      message: "No se pudo actualizar la administración",
      fields,
    };
  }
}

export async function toggleAdministrationStatus(id: string): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) {
    return { success: false, message: "No autorizado" };
  }
  if (!objectIdSchema.safeParse(id).success) {
    return { success: false, message: "Administración no encontrada" };
  }

  try {
    await connectToDB();

    const administration = await Administration.findOne({ _id: id });
    if (!administration) {
      return { success: false, message: "Administración no encontrada" };
    }

    if (!administration.isActive && !administration.linkedPaymentAccount) {
      return {
        success: false,
        message: "La administración no tiene una cuenta de cobro vinculada: la activa su administrador",
      };
    }
    administration.isActive = !administration.isActive;
    await administration.save();

    revalidatePath("/superadmin/administrations");

    return {
      success: true,
      message: administration.isActive ? "Administración activada" : "Administración desactivada",
    };
  } catch {
    return { success: false, message: "No se pudo cambiar el estado" };
  }
}

const OWN_ADMINISTRATION_PATH = "/admin/administration";
const DUPLICATE_ADMINISTRATION_NAME = "Ya existe otra administración con ese nombre";

// Mi Administración: the administrator edits the data of their own administration.
export async function modifyOwnAdministration(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return { success: false, message: "No autorizado" };

  const fields = getFormFields(formData, ADMINISTRATION_FIELDS);
  const validated = administrationSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    await connectToDB();
    const administration = await Administration.findById(admin.administration);
    if (!administration) return { success: false, message: "No autorizado", fields };

    const nameTaken = await Administration.exists({ name: validated.data.name, _id: { $ne: administration._id } });
    if (nameTaken) return { success: false, errors: { name: DUPLICATE_ADMINISTRATION_NAME }, fields };

    administration.set(validated.data);
    await administration.save();
  } catch (error) {
    if (isDuplicateKeyError(error)) return { success: false, errors: { name: DUPLICATE_ADMINISTRATION_NAME }, fields };
    return { success: false, message: "No se pudieron guardar los cambios", fields };
  }

  revalidatePath(OWN_ADMINISTRATION_PATH);
  revalidatePath("/superadmin/administrations");
  return { success: true, message: "Cambios guardados", fields };
}

// The administration becomes active once its payment account is linked.
export async function linkPaymentAccount(): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return { success: false, message: "No autorizado" };

  try {
    await connectToDB();
    const administration = await Administration.findById(admin.administration);
    if (!administration) return { success: false, message: "No autorizado" };

    //! Link the account with the Mercado Pago authorization flow and store its token; this mock stores a test authorization
    administration.linkedPaymentAccount = `MOCK-${randomUUID()}`;
    administration.isActive = true;
    await administration.save();
  } catch {
    return { success: false, message: "No se pudo vincular la cuenta de cobro" };
  }

  revalidatePath(OWN_ADMINISTRATION_PATH);
  revalidatePath("/superadmin/administrations");
  return { success: true, message: "Cuenta de cobro vinculada" };
}

const ADMINISTRATOR_FIELDS = ["firstname", "lastname", "email"];

// The new administrator is created inactive and activates the account with the emailed code.
export async function addAdministrator(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return { success: false, message: "No autorizado" };

  const fields = getFormFields(formData, ADMINISTRATOR_FIELDS);
  const validated = newAdministratorSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }
  const { firstname, lastname, email } = validated.data;

  let administrationName: string;
  try {
    await connectToDB();
    const administration = await Administration.findById(admin.administration).select("name").lean();
    if (!administration) return { success: false, message: "No autorizado", fields };
    administrationName = administration.name;

    if (await User.exists({ email })) {
      return { success: false, errors: { email: "Ya existe un usuario con ese email" }, fields };
    }

    await User.create({
      firstname,
      lastname,
      email,
      role: UserRole.ADMIN,
      isActive: false,
      administration: administration._id,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) return { success: false, errors: { email: "Ya existe un usuario con ese email" }, fields };
    return { success: false, message: "No se pudo agregar el administrador", fields };
  }

  await sendEmail({
    to: email,
    subject: "Activá tu cuenta de administrador",
    text: `Te sumaron como administrador de ${administrationName} en Conflux. Activá tu cuenta en /activate con tu email y el código ${getVerificationCode()}.`,
  });

  revalidatePath(OWN_ADMINISTRATION_PATH);
  revalidatePath("/superadmin/users");
  return { success: true, message: "Administrador agregado" };
}

// Only the other administrators of the same administration; each one edits their own data in their profile.
async function changeAdministratorStatus(userId: string, active: boolean): Promise<ActionResponse> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return { success: false, message: "No autorizado" };
  if (!objectIdSchema.safeParse(userId).success || userId === admin.id) {
    return { success: false, message: "Administrador no encontrado" };
  }

  try {
    await connectToDB();
    const user = await User.findOne({ _id: userId, role: UserRole.ADMIN, administration: admin.administration });
    if (!user) return { success: false, message: "Administrador no encontrado" };

    if (active && !user.activatedAt) {
      return { success: false, message: PENDING_ACTIVATION_MESSAGE };
    }
    if (!active && (await isLastActiveAdmin(userId))) {
      return { success: false, message: LAST_ACTIVE_ADMIN_MESSAGE };
    }

    user.isActive = active;
    await user.save();
  } catch {
    return { success: false, message: "No se pudo cambiar el estado del administrador" };
  }

  revalidatePath(OWN_ADMINISTRATION_PATH);
  revalidatePath("/superadmin/users");
  return { success: true, message: active ? "Administrador activado" : "Administrador desactivado" };
}

export async function activateAdministrator(userId: string) {
  return changeAdministratorStatus(userId, true);
}

export async function deactivateAdministrator(userId: string) {
  return changeAdministratorStatus(userId, false);
}
