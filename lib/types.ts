import { UserRole } from "@/lib/enums";

export interface IUserAuth {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}
