import { Crown } from "lucide-react";
import { BADGE, INACTIVE_BADGE } from "@/components/work-screen/badge-styles";
import { UserRole, type SubscriptionPlan } from "@/lib/enums";
import { PLANS } from "@/lib/plans";
import { cn } from "@/lib/utils";

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.CLIENT]: "Cliente",
  [UserRole.ADMIN]: "Administrador",
  [UserRole.SUPERADMIN]: "Super Admin",
};

const ROLE_STYLES: Record<UserRole, string> = {
  [UserRole.CLIENT]: "bg-primary-50 text-primary-700 ring-1 ring-primary-200",
  [UserRole.ADMIN]: "bg-secondary-50 text-secondary-700 ring-1 ring-secondary-200",
  [UserRole.SUPERADMIN]: "bg-gradient-to-r from-primary-500 to-secondary-500 text-white",
};


export function RoleBadge({ role, muted = false }: { role: UserRole; muted?: boolean }) {
  return <span className={cn(BADGE, muted ? INACTIVE_BADGE : ROLE_STYLES[role])}>{USER_ROLE_LABELS[role]}</span>;
}

export function PlanBadge({ plan, muted = false }: { plan: SubscriptionPlan; muted?: boolean }) {
  return (
    <span className={cn(BADGE, muted ? INACTIVE_BADGE : "bg-secondary-50 text-secondary-700 ring-1 ring-secondary-200")}>
      <Crown className="size-3" />
      {PLANS[plan].name}
    </span>
  );
}
