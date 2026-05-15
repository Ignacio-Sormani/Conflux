import NextAuth, { User as NextUser } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { IUserAuth } from "@/lib/types";
import { UserRole } from "@/lib/enums";
import { JWT } from "next-auth/jwt";
import { getRoleHomePage } from "@/lib/auth-utils";

declare module "next-auth" {
  interface User extends IUserAuth {}
}

interface LoginCredentials {
  email: string;
  password: string;
}

const login = async ({
  email,
  password,
}: LoginCredentials): Promise<IUserAuth | null> => {
  const baseUrl =
    process.env.NEXTAUTH_URL ||
    process.env.VERCEL_URL ||
    "http://localhost:3000";

  try {
    const res = await fetch(`${baseUrl}/api/auth/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) return null;

    const user = await res.json();
    return user;
  } catch (err) {
    return null;
  }
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials): Promise<NextUser | null> {
        try {
          const user = await login(credentials as LoginCredentials);
          return user;
        } catch (err) {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }: { token: JWT; user?: NextUser }): Promise<JWT> {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.firstname = user.firstname;
        token.lastname = user.lastname;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }: any): Promise<any> {
      if (token) {
        session.user = {
          id: token.id,
          email: token.email,
          firstname: token.firstname,
          lastname: token.lastname,
          role: token.role,
        };
      }
      return session;
    },
    authorized({ auth, request }): boolean | Response {
      const user = auth?.user;
      const pathname = request.nextUrl?.pathname || "";
      const isOnAdminPanel = pathname.startsWith("/admin");
      const isOnSuperadminPanel = pathname.startsWith("/superadmin");
      const isOnClientPage = pathname.startsWith("/client");
      const isOnLoginPage = pathname.startsWith("/login");
      const isOnRegisterPage = pathname.startsWith("/register");
      const isOnHomePage = pathname === "/";
      const isOnDemoPage = pathname.startsWith("/demo");

      // Redirect to role home page helper
      const redirectToRoleHome = () => {
        if (!user?.role) return false;
        const roleHome = getRoleHomePage(user.role);
        return Response.redirect(new URL(roleHome, request.nextUrl));
      };

      // ALLOW PUBLIC ACCESS TO DEMO PAGES
      if (isOnDemoPage) {
        return true;
      }

      // ONLY ADMIN CAN REACH THE ADMIN DASHBOARD
      if (isOnAdminPanel && user?.role !== UserRole.ADMIN) {
        return user ? redirectToRoleHome() : false;
      }

      // ONLY SUPERADMIN CAN REACH THE SUPERADMIN DASHBOARD
      if (isOnSuperadminPanel && user?.role !== UserRole.SUPERADMIN) {
        return user ? redirectToRoleHome() : false;
      }

      // ONLY CLIENT USERS CAN REACH THE CLIENT PAGE
      if (isOnClientPage && user?.role !== UserRole.CLIENT) {
        return user ? redirectToRoleHome() : false;
      }

      // REDIRECT AUTHENTICATED USERS FROM LOGIN/REGISTER TO THEIR ROLE HOME
      if ((isOnLoginPage || isOnRegisterPage) && user) {
        return redirectToRoleHome();
      }

      // HOME PAGE: Allow unauthenticated users and CLIENT users
      // ADMIN and SUPERADMIN get redirected to their dashboards
      if (isOnHomePage && user && user.role !== UserRole.CLIENT) {
        return redirectToRoleHome();
      }

      return true;
    },
  },
});
