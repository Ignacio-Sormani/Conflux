import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// The proxy runs on every request, so it uses only the shared config: the role
// comes from the JWT, without loading mongoose or bcrypt or querying the database.
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
