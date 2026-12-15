import type { Types } from "mongoose";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { UserRole } from "@/lib/enums";
import { Administration, Space, User, type IAdministrationSchema } from "@/models";

export interface AdministrationAdmin {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  isActive: boolean;
  // Never activated with the code: only its owner can activate it.
  isPendingActivation: boolean;
  isCurrentUser: boolean;
}

export interface AdministrationDetail {
  id: string;
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
  isPaymentAccountLinked: boolean;
  // An administration is activated only with an active administrator and its payment account linked.
  canActivate: boolean;
  admins: AdministrationAdmin[];
}

export interface AdministrationListItem {
  id: string;
  name: string;
  isActive: boolean;
  isPaymentAccountLinked: boolean;
  adminCount: number;
  spaceCount: number;
  // An administration is activated only with an active administrator and its payment account linked.
  canActivate: boolean;
}

type LeanAdministration = IAdministrationSchema & { _id: Types.ObjectId };

async function buildAdministrationDetail(
  administration: LeanAdministration,
  currentUserId?: string
): Promise<AdministrationDetail> {
  const admins = await User.find({ administration: administration._id, role: UserRole.ADMIN })
    .select("firstname lastname email isActive activatedAt")
    .collation({ locale: "es" })
    .sort({ firstname: 1, lastname: 1 })
    .lean();

  const isPaymentAccountLinked = Boolean(administration.linkedPaymentAccount);
  return {
    id: administration._id.toString(),
    name: administration.name,
    address: administration.address,
    phone: administration.phone,
    isActive: administration.isActive,
    isPaymentAccountLinked,
    canActivate: isPaymentAccountLinked && admins.some((user) => user.isActive && user.activatedAt),
    admins: admins.map((user) => ({
      id: user._id.toString(),
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      isActive: user.isActive,
      isPendingActivation: !user.activatedAt,
      isCurrentUser: user._id.toString() === currentUserId,
    })),
  };
}

// The administration of the signed-in administrator, with its administrators.
export async function getOwnAdministration(): Promise<AdministrationDetail | null> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return null;

  await connectToDB();
  const administration = await Administration.findById(admin.administration).lean<LeanAdministration>();
  if (!administration) return null;
  return buildAdministrationDetail(administration, admin.id);
}

// Every administration, for the Super Admin, with the counts its list shows.
export async function getAdministrations(): Promise<AdministrationListItem[]> {
  const superadmin = await requireRole(UserRole.SUPERADMIN);
  if (!superadmin) return [];

  await connectToDB();
  const [administrations, admins, spaces] = await Promise.all([
    Administration.find().collation({ locale: "es" }).sort({ name: 1 }).lean<LeanAdministration[]>(),
    User.find({ role: UserRole.ADMIN, administration: { $exists: true } })
      .select("administration isActive activatedAt")
      .lean(),
    Space.find().select("administration").lean(),
  ]);

  return administrations.map((administration) => {
    const id = administration._id.toString();
    const ownAdmins = admins.filter((admin) => admin.administration?.toString() === id);
    const isPaymentAccountLinked = Boolean(administration.linkedPaymentAccount);
    return {
      id,
      name: administration.name,
      isActive: administration.isActive,
      isPaymentAccountLinked,
      adminCount: ownAdmins.length,
      spaceCount: spaces.filter((space) => space.administration.toString() === id).length,
      canActivate: isPaymentAccountLinked && ownAdmins.some((admin) => admin.isActive && admin.activatedAt),
    };
  });
}

export async function getAdministration(administrationId: string): Promise<AdministrationDetail | null> {
  const superadmin = await requireRole(UserRole.SUPERADMIN);
  if (!superadmin) return null;

  await connectToDB();
  const administration = await Administration.findById(administrationId).lean<LeanAdministration>();
  if (!administration) return null;
  return buildAdministrationDetail(administration);
}
