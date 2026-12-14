import { CATEGORY_STYLES } from "@/components/space-management/space-badges";
import type { SpaceCategory } from "@/lib/enums";
import { cn } from "@/lib/utils";

interface SpaceThumbnailProps {
  category: SpaceCategory;
  isActive: boolean;
  className?: string;
}

// The category icon of the space with the status dot of the work screens.
export function SpaceThumbnail({ category, isActive, className }: SpaceThumbnailProps) {
  const { icon: Icon, tile } = CATEGORY_STYLES[category];

  return (
    <span className={cn("relative shrink-0", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "flex size-full items-center justify-center rounded-xl bg-gradient-to-br text-white",
          isActive ? tile : "from-neutral-300 to-neutral-400"
        )}
      >
        <Icon className="size-1/2" />
      </span>
      <span
        role="img"
        aria-label={isActive ? "Activo" : "Inactivo"}
        title={isActive ? "Activo" : "Inactivo"}
        className={cn(
          "absolute -right-0.5 -bottom-0.5 size-3 rounded-full ring-2 ring-white",
          isActive ? "bg-success-500" : "bg-neutral-400"
        )}
      />
    </span>
  );
}
