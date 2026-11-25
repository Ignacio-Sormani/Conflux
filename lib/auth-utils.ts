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
