import { auth } from "@/auth";
import type { PublicAccount } from "@/components/public/public-header";

// The public header reads the session on the server: after the login server
// action redirects, the client-side SessionProvider still holds the old one.
export async function getPublicAccount(): Promise<PublicAccount | null> {
  const user = (await auth())?.user;
  return user?.role
    ? { firstname: user.firstname, lastname: user.lastname, role: user.role }
    : null;
}
