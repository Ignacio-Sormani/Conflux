import { UserRole } from "@/lib/enums";

export function getRoleHomePage(role: UserRole): string {
  switch (role) {
    case UserRole.SUPERADMIN:
      return "/superadmin";
    case UserRole.ADMIN:
      return "/admin";
    case UserRole.CLIENT:
    default:
      return "/explore";
  }
}

const AUTH_PAGES = ["/login", "/register", "/recover", "/register-admin"];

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

const ROLE_ROOTS: Record<UserRole, string> = {
  [UserRole.SUPERADMIN]: "/superadmin",
  [UserRole.ADMIN]: "/admin",
  [UserRole.CLIENT]: "/client",
};

function isUnderRoot(pathname: string, root: string): boolean {
  return pathname === root || pathname.startsWith(`${root}/`);
}

export function getLoginRedirect(role: UserRole, callbackUrl: unknown): string {
  const path = getCallbackPath(callbackUrl);
  if (!path) return getRoleHomePage(role);

  const { pathname } = new URL(path, "http://localhost");
  const isOtherRoleRoute = Object.entries(ROLE_ROOTS).some(
    ([routeRole, root]) => routeRole !== role && isUnderRoot(pathname, root)
  );
  return isOtherRoleRoute ? getRoleHomePage(role) : path;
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
