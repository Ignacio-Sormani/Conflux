import { BADGE } from "@/components/work-screen/badge-styles";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  isActive: boolean;
  // "Activa" or "Inactiva" for a feminine noun.
  feminine?: boolean;
  // An account that was never activated with its code.
  pendingActivation?: boolean;
}

// "Activo" or "Inactivo" with its dot, or "Pendiente de activación" for an account not activated yet.
export function StatusBadge({ isActive, feminine = false, pendingActivation = false }: StatusBadgeProps) {
  if (pendingActivation) {
    return (
      <span className={cn(BADGE, "bg-warning-50 text-warning-700 ring-1 ring-warning-200")}>
        <span className="size-1.5 rounded-full bg-warning-500" />
        Pendiente de activación
      </span>
    );
  }

  const label = isActive ? (feminine ? "Activa" : "Activo") : feminine ? "Inactiva" : "Inactivo";
  return (
    <span
      className={cn(
        BADGE,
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
