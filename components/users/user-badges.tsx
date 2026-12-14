import { Crown } from "lucide-react";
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

const pill = "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold";

// An inactive account shows its badges in gray, like the rest of its row.
// The dashed border keeps it the same size as the other badges while reading as disabled.
const MUTED = "border border-dashed border-neutral-300 bg-transparent px-[9px] py-px text-neutral-400";

export function RoleBadge({ role, muted = false }: { role: UserRole; muted?: boolean }) {
  return <span className={cn(pill, muted ? MUTED : ROLE_STYLES[role])}>{USER_ROLE_LABELS[role]}</span>;
}

export function StatusBadge({ isActive, feminine = false }: { isActive: boolean; feminine?: boolean }) {
  const label = isActive ? (feminine ? "Activa" : "Activo") : feminine ? "Inactiva" : "Inactivo";
  return (
    <span
      className={cn(
        pill,
        isActive
          ? "bg-success-50 text-success-700 ring-1 ring-success-200"
          : "bg-neutral-100 text-neutral-600 ring-1 ring-neutral-200"
      )}
    >
      <span className={cn("size-1.5 rounded-full", isActive ? "bg-success-500" : "bg-neutral-400")} />
      {label}
    </span>
  );
}

export function PlanBadge({ plan, muted = false }: { plan: SubscriptionPlan; muted?: boolean }) {
  return (
    <span className={cn(pill, muted ? MUTED : "bg-secondary-50 text-secondary-700 ring-1 ring-secondary-200")}>
      <Crown className="size-3" />
      {PLANS[plan].name}
    </span>
  );
}
