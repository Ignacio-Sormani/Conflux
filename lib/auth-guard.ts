import { auth } from "@/auth";
import { isAccountActive } from "@/lib/account-check";
import type { UserRole } from "@/lib/enums";

// Server Actions can be called outside the navigation, so each one checks the
// session, the account and the role itself.
export async function requireRole(...roles: UserRole[]) {
  const sessionUser = (await auth())?.user;
  const id = sessionUser?.id;
  if (!sessionUser || !id || !roles.includes(sessionUser.role)) return null;
  if (!(await isAccountActive(id, sessionUser.role))) return null;

  return { ...sessionUser, id };
}
