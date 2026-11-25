import { auth } from "@/auth";
import type { UserRole } from "@/lib/enums";

// Server Actions are public endpoints that proxy.ts does not protect, so each
// one checks the session itself.
export async function requireRole(...roles: UserRole[]) {
  const user = (await auth())?.user;
  if (!user?.role || !roles.includes(user.role)) return null;
  return user;
}
