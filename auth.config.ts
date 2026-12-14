import { CredentialsSignin, type NextAuthConfig, type Session } from "next-auth";
import type { JWT } from "next-auth/jwt";
import { IUserAuth } from "@/lib/types";
import { UserRole } from "@/lib/enums";
import { AUTH_PAGES, getRoleHomePage, getRouteRole } from "@/lib/auth-utils";
import { isAccountActive } from "@/lib/account-check";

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

// Shared by proxy.ts and auth.ts. The Credentials provider is added in auth.ts;
// `authorized` only runs in the proxy, on every request.
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  // Wrong credentials are an expected outcome, not a failure: one line instead
  // of the stack trace, without the email, which is personal data.
  logger: {
    error(error) {
      if (error instanceof CredentialsSignin) {
        console.warn("[auth] Failed sign-in attempt");
        return;
      }
      console.error(error);
    },
  },
  providers: [],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user?.id) {
        token.id = user.id;
        token.email = user.email;
        token.firstname = user.firstname;
        token.lastname = user.lastname;
        token.role = user.role;
        token.isActive = user.isActive;
      }
      // After editing the profile the header shows the new name. Only the name
      // can change this way: role and account status come from the database.
      if (trigger === "update" && session?.user) {
        token.firstname = session.user.firstname ?? token.firstname;
        token.lastname = session.user.lastname ?? token.lastname;
      }
      return token;
    },
    // Typed by hand: the inferred session expects the database adapter's user.
    async session({ session, token }: { session: Session; token: JWT }) {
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
    // Returning false sends a visitor to the login page. A session whose account
    // is no longer active, on any page, is ended at /logout.
    async authorized({ auth, request }) {
      // A Server Action expects its own response, not a redirect. Each action
      // checks the session, the account and the role itself.
      if (request.headers.has("next-action")) return true;

      const user = auth?.user;
      const { pathname } = request.nextUrl;
      const routeRole = getRouteRole(pathname);

      if (!user?.id || !user.role) return !routeRole;

      // On a public page the visitor stays there, now without a session.
      if (pathname !== "/logout" && !(await isAccountActive(user.id, user.role))) {
        const logoutUrl = new URL("/logout", request.nextUrl);
        if (!routeRole) logoutUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
        return Response.redirect(logoutUrl);
      }

      if ((routeRole && routeRole !== user.role) || AUTH_PAGES.includes(pathname)) {
        return Response.redirect(new URL(getRoleHomePage(user.role), request.nextUrl));
      }
      return true;
    },
  },
} satisfies NextAuthConfig;
