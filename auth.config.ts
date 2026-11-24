import type { NextAuthConfig, Session } from "next-auth";
import { User as NextUser } from "next-auth";
import { JWT } from "next-auth/jwt";
import { IUserAuth } from "@/lib/types";
import { UserRole } from "@/lib/enums";
import { getRoleHomePage } from "@/lib/auth-utils";

declare module "next-auth" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- module augmentation must be an interface
  interface User extends IUserAuth {}
}

// next-auth/jwt only re-exports this module, so the augmentation targets it directly.
declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    firstname: string;
    lastname: string;
    role: UserRole;
    isActive: boolean;
  }
}

// Edge-safe auth configuration shared by the middleware and the full Node
// instance. It must not import Node-only code (mongoose, bcrypt), so the
// Credentials provider (with its DB-backed `authorize`) is added in auth.ts.
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }: { token: JWT; user?: NextUser }): Promise<JWT> {
      if (user?.id) {
        token.id = user.id;
        token.email = user.email;
        token.firstname = user.firstname;
        token.lastname = user.lastname;
        token.role = user.role;
        token.isActive = user.isActive;
      }
      return token;
    },
    async session({ session, token }: { session: Session; token: JWT }): Promise<Session> {
      if (token) {
        session.user = {
          id: token.id,
          email: token.email ?? "",
          firstname: token.firstname,
          lastname: token.lastname,
          role: token.role,
          isActive: token.isActive,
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
} satisfies NextAuthConfig;
