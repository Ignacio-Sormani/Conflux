import { BADGE } from "@/components/work-screen/badge-styles";
import { EventStatus } from "@/lib/enums";
import { cn } from "@/lib/utils";

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  [EventStatus.CREATED]: "Creado",
  [EventStatus.CONFIRMED]: "Confirmado",
  [EventStatus.FINALIZED]: "Finalizado",
  [EventStatus.CANCELLED]: "Cancelado",
};

const STYLES: Record<EventStatus, { badge: string; dot: string }> = {
  [EventStatus.CREATED]: { badge: "bg-neutral-100 text-neutral-700 ring-neutral-200", dot: "bg-neutral-400" },
  [EventStatus.CONFIRMED]: { badge: "bg-primary-50 text-primary-700 ring-primary-200", dot: "bg-primary-600" },
  [EventStatus.FINALIZED]: { badge: "bg-success-50 text-success-700 ring-success-200", dot: "bg-success-600" },
  [EventStatus.CANCELLED]: { badge: "bg-error-50 text-error-700 ring-error-200", dot: "bg-error-600" },
};

export function EventStatusBadge({ status }: { status: EventStatus }) {
  return (
    <span className={cn(BADGE, "ring-1", STYLES[status].badge)}>
      <span className={cn("size-1.5 rounded-full", STYLES[status].dot)} />
      {EVENT_STATUS_LABELS[status]}
    </span>
  );
}
