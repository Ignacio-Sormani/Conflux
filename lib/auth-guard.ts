import { auth } from "@/auth";
import { connectToDB } from "@/lib/database";
import type { UserRole } from "@/lib/enums";
import { User } from "@/models";

// Server Actions are public endpoints that proxy.ts does not protect, so each
// one checks the session itself. The JWT outlives a deactivation, deletion or
// role change, so the account is read again from the database.
export async function requireRole(...roles: UserRole[]) {
  const sessionUser = (await auth())?.user;
  if (!sessionUser?.id) return null;

  try {
    await connectToDB();
    const user = await User.findOne({ _id: sessionUser.id, isActive: true })
      .select("role")
      .lean<{ role: UserRole }>();
    if (!user || !roles.includes(user.role)) return null;
  } catch {
    return null;
  }

  return sessionUser;
}
