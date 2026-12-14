import { UserRole } from "@/lib/enums";

// root: the routes only that role can open. home: where the role lands.
const ROLE_ROUTES: Record<UserRole, { root: string; home: string }> = {
  [UserRole.SUPERADMIN]: { root: "/superadmin", home: "/superadmin" },
  [UserRole.ADMIN]: { root: "/admin", home: "/admin" },
  [UserRole.CLIENT]: { root: "/client", home: "/explore" },
};

export function getRoleHomePage(role: UserRole) {
  return ROLE_ROUTES[role].home;
}

export function getRouteRole(pathname: string) {
  return Object.values(UserRole).find((role) => {
    const { root } = ROLE_ROUTES[role];
    return pathname === root || pathname.startsWith(`${root}/`);
  });
}

export const AUTH_PAGES = ["/login", "/register", "/recover", "/activate"];

// The proxy sends the full URL of the protected page. Only its path is kept, so
// a crafted callbackUrl cannot send the user to another site.
export function getCallbackPath(callbackUrl: unknown): string | null {
  if (typeof callbackUrl !== "string" || !callbackUrl) return null;

  let url: URL;
  try {
    url = new URL(callbackUrl, "http://localhost");
  } catch {
    return null;
  }

  if (url.pathname.startsWith("//") || AUTH_PAGES.includes(url.pathname)) {
    return null;
  }
  return `${url.pathname}${url.search}`;
}

export function getLoginRedirect(role: UserRole, callbackUrl: unknown) {
  const path = getCallbackPath(callbackUrl);
  if (!path) return getRoleHomePage(role);

  const routeRole = getRouteRole(new URL(path, "http://localhost").pathname);
  return routeRole && routeRole !== role ? getRoleHomePage(role) : path;
}

export function mapUserToAuthData(user: {
  _id: { toString(): string };
  firstname: string;
  lastname: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}) {
  return {
    id: user._id.toString(),
    firstname: user.firstname,
    lastname: user.lastname,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
}
