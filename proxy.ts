import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Edge middleware runs the auth check using only the edge-safe config, so no
// Node-only code (mongoose, bcrypt) is pulled into the middleware bundle.
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
