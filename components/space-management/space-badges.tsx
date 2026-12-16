import { Briefcase, Mic, PartyPopper, Trees, type LucideIcon } from "lucide-react";
import { SPACE_CATEGORY_LABELS } from "@/components/spaces/space-labels";
import { BADGE, INACTIVE_BADGE } from "@/components/work-screen/badge-styles";
import { SlotStatus, SpaceCategory } from "@/lib/enums";
import { cn } from "@/lib/utils";

export const CATEGORY_STYLES: Record<SpaceCategory, { icon: LucideIcon; badge: string; tile: string }> = {
  [SpaceCategory.SOCIAL]: {
    icon: PartyPopper,
    badge: "bg-primary-50 text-primary-700 ring-1 ring-primary-200",
    tile: "from-primary-400 to-primary-600",
  },
  [SpaceCategory.CORPORATE]: {
    icon: Briefcase,
    badge: "bg-secondary-50 text-secondary-700 ring-1 ring-secondary-200",
    tile: "from-secondary-400 to-secondary-600",
  },
  [SpaceCategory.RECREATIONAL]: {
    icon: Trees,
    badge: "bg-success-50 text-success-700 ring-1 ring-success-200",
    tile: "from-success-400 to-success-600",
  },
  [SpaceCategory.CONFERENCE]: {
    icon: Mic,
    badge: "bg-warning-50 text-warning-700 ring-1 ring-warning-200",
    tile: "from-warning-400 to-warning-600",
  },
};

export function CategoryBadge({ category, muted = false }: { category: SpaceCategory; muted?: boolean }) {
  return (
    <span className={cn(BADGE, muted ? INACTIVE_BADGE : CATEGORY_STYLES[category].badge)}>
      {SPACE_CATEGORY_LABELS[category]}
    </span>
  );
}

const SLOT_STATUS: Record<SlotStatus, { label: string; style: string; dot: string }> = {
  [SlotStatus.AVAILABLE]: {
    label: "Disponible",
    style: "bg-success-50 text-success-700 ring-1 ring-success-200",
    dot: "bg-success-500",
  },
  [SlotStatus.EXPIRED]: {
    label: "Vencido",
    style: "bg-neutral-100 text-neutral-600 ring-1 ring-neutral-200",
    dot: "bg-neutral-400",
  },
  [SlotStatus.BLOCKED]: {
    label: "Bloqueado",
    style: "bg-warning-50 text-warning-700 ring-1 ring-warning-200",
    dot: "bg-warning-500",
  },
  [SlotStatus.RESERVED]: {
    label: "Reservado",
    style: "bg-primary-50 text-primary-700 ring-1 ring-primary-200",
    dot: "bg-primary-500",
  },
};

export function SlotStatusBadge({ status }: { status: SlotStatus }) {
  const { label, style, dot } = SLOT_STATUS[status];
  return (
    <span className={cn(BADGE, style)}>
      <span className={cn("size-1.5 rounded-full", dot)} />
      {label}
    </span>
  );
}
