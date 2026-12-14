import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { connectToDB } from "@/lib/database";
import { User } from "@/models";
import { mapUserToAuthData } from "@/lib/auth-utils";
import { loginSchema } from "@/lib/validations";

async function verifyCredentials(email: string, password: string) {
  await connectToDB();

  const user = await User.findOne({ email });
  if (!user?.isActive || !user.password) return null;
  if (!(await bcrypt.compare(password, user.password))) return null;

  return mapUserToAuthData(user);
}

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        try {
          return await verifyCredentials(parsed.data.email, parsed.data.password);
        } catch {
          return null;
        }
      },
    }),
  ],
});
