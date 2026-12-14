import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Runs on every request except static files and /api: checks the JWT and, when
// there is a session, that its account is still active (see `authorized`).
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
