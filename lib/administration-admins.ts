import { connectToDB } from "@/lib/database";
import { UserRole } from "@/lib/enums";
import { Institution, User } from "@/models";

export const LAST_ACTIVE_ADMIN_MESSAGE =
  "Es el último administrador activo de una administración activa. Sumá otro administrador antes de darlo de baja";

// An active administration must always keep an active administrator, so
// deactivating or deleting the last one is rejected. Inactive administrations
// do not count.
export async function isLastActiveAdmin(userId: string): Promise<boolean> {
  await connectToDB();

  const administrations = await Institution.find({ admins: userId, isActive: true })
    .select("admins")
    .lean();

  for (const administration of administrations) {
    const otherActiveAdmins = await User.countDocuments({
      _id: { $in: administration.admins, $ne: userId },
      role: UserRole.ADMIN,
      isActive: true,
    });
    if (otherActiveAdmins === 0) return true;
  }

  return false;
}
