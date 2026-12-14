import type { Types } from "mongoose";
import { connectToDB } from "@/lib/database";
import type { UserRole } from "@/lib/enums";
import { User } from "@/models";

// A valid JWT is not enough: it outlives a deactivation, a deletion or a role
// change, so the account is read again. A database error counts as invalid.
export async function findActiveAccount(userId: string, role: UserRole) {
  try {
    await connectToDB();
    const user = await User.findOne({ _id: userId, isActive: true })
      .select("role administration")
      .lean<{ role: UserRole; administration?: Types.ObjectId }>();
    return user?.role === role ? user : null;
  } catch {
    return null;
  }
}

export async function isAccountActive(userId: string, role: UserRole) {
  return (await findActiveAccount(userId, role)) !== null;
}
