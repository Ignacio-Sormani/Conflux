import { BADGE } from "@/components/work-screen/badge-styles";
import { cn } from "@/lib/utils";

// "Activo" or "Inactivo" ("Activa" or "Inactiva" for a feminine noun) with its dot.
export function StatusBadge({ isActive, feminine = false }: { isActive: boolean; feminine?: boolean }) {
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
