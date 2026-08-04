import NextAuth, { User as NextUser } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { connectToDB } from "@/lib/database";
import { User } from "@/models";
import { mapUserToAuthData } from "@/lib/auth-utils";

// Verifies credentials directly against the database. Runs only in the Node
// runtime (server actions / route handlers), never in the edge middleware,
// which uses the edge-safe authConfig instead.
const verifyCredentials = async (
  email: string,
  password: string
): Promise<NextUser | null> => {
  await connectToDB();

  const user = await User.findOne({ email });
  if (!user?.isActive) return null;

  const isPasswordCorrect = await bcrypt.compare(password, user.password);
  if (!isPasswordCorrect) return null;

  return mapUserToAuthData(user);
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials): Promise<NextUser | null> {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        try {
          return await verifyCredentials(email, password);
        } catch {
          return null;
        }
      },
    }),
  ],
});
