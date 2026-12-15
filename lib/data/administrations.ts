import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { UserRole } from "@/lib/enums";
import { Administration, User } from "@/models";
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

export interface AdministrationAdmin {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  isActive: boolean;
  // Added by another administrator and not activated with the code yet.
  isPendingActivation: boolean;
  isCurrentUser: boolean;
}

export interface OwnAdministration {
  id: string;
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
  isPaymentAccountLinked: boolean;
  admins: AdministrationAdmin[];
}

// The administration of the signed-in administrator, with its administrators.
export async function getOwnAdministration(): Promise<OwnAdministration | null> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return null;

  await connectToDB();
  const administration = await Administration.findById(admin.administration).lean();
  if (!administration) return null;

  const admins = await User.find({ administration: administration._id, role: UserRole.ADMIN })
    .select("firstname lastname email isActive password")
    .collation({ locale: "es" })
    .sort({ firstname: 1, lastname: 1 })
    .lean();

  return {
    id: administration._id.toString(),
    name: administration.name,
    address: administration.address,
    phone: administration.phone,
    isActive: administration.isActive,
    isPaymentAccountLinked: Boolean(administration.linkedPaymentAccount),
    admins: admins.map((user) => ({
      id: user._id.toString(),
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      isActive: user.isActive,
      isPendingActivation: !user.isActive && !user.password,
      isCurrentUser: user._id.toString() === admin.id,
    })),
  };
}
