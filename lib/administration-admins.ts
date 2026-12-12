import { connectToDB } from "@/lib/database";
import { UserRole } from "@/lib/enums";
import { Administration, User } from "@/models";

export const LAST_ACTIVE_ADMIN_MESSAGE =
  "Es el último administrador activo de una administración activa. Sumá otro administrador antes de darlo de baja";

// An active administration must always keep an active administrator, so
// deactivating or deleting the last one is rejected. Inactive administrations
// do not count.
export async function isLastActiveAdmin(userId: string): Promise<boolean> {
  await connectToDB();

  const admin = await User.findOne({ _id: userId, role: UserRole.ADMIN })
    .select("administration")
    .lean();
  if (!admin?.administration) return false;

  const administration = await Administration.findOne({ _id: admin.administration, isActive: true })
    .select("_id")
    .lean();
  if (!administration) return false;

  const otherActiveAdmins = await User.countDocuments({
    _id: { $ne: userId },
    administration: administration._id,
    role: UserRole.ADMIN,
    isActive: true,
  });
  return otherActiveAdmins === 0;
}
