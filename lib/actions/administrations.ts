"use server";

import mongoose from "mongoose";
import { connectToDB } from "@/lib/database";
import { Administration, User } from "@/models";
import {
  createAdministrationSchema,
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
