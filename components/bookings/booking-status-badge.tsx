import { BADGE } from "@/components/work-screen/badge-styles";
import { BookingStatus } from "@/lib/enums";
import { cn } from "@/lib/utils";

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  [BookingStatus.PENDING_PAYMENT]: "Pendiente de pago",
  [BookingStatus.CONFIRMED]: "Confirmada",
  [BookingStatus.COMPLETED]: "Completada",
  [BookingStatus.CANCELLED]: "Cancelada",
};

const STYLES: Record<BookingStatus, { badge: string; dot: string }> = {
  [BookingStatus.PENDING_PAYMENT]: { badge: "bg-warning-50 text-warning-700 ring-warning-200", dot: "bg-warning-500" },
  [BookingStatus.CONFIRMED]: { badge: "bg-primary-50 text-primary-700 ring-primary-200", dot: "bg-primary-600" },
  [BookingStatus.COMPLETED]: { badge: "bg-success-50 text-success-700 ring-success-200", dot: "bg-success-600" },
  [BookingStatus.CANCELLED]: { badge: "bg-error-50 text-error-700 ring-error-200", dot: "bg-error-600" },
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={cn(BADGE, "ring-1", STYLES[status].badge)}>
      <span className={cn("size-1.5 rounded-full", STYLES[status].dot)} />
      {BOOKING_STATUS_LABELS[status]}
    </span>
  );
}
