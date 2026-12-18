import { SUPPORT_QUERY_STATUS_LABELS } from "@/components/support/support-labels";
import { BADGE } from "@/components/work-screen/badge-styles";
import { SupportQueryStatus } from "@/lib/enums";
import { cn } from "@/lib/utils";

const STYLES: Record<SupportQueryStatus, { badge: string; dot: string }> = {
  [SupportQueryStatus.OPEN]: { badge: "bg-primary-50 text-primary-700 ring-primary-200", dot: "bg-primary-600" },
  [SupportQueryStatus.ESCALATED]: { badge: "bg-warning-50 text-warning-700 ring-warning-200", dot: "bg-warning-500" },
  [SupportQueryStatus.IN_PROGRESS]: { badge: "bg-secondary-50 text-secondary-700 ring-secondary-200", dot: "bg-secondary-500" },
  [SupportQueryStatus.CLOSED]: { badge: "bg-success-50 text-success-700 ring-success-200", dot: "bg-success-600" },
};

export function SupportStatusBadge({ status }: { status: SupportQueryStatus }) {
  return (
    <span className={cn(BADGE, "ring-1", STYLES[status].badge)}>
      <span className={cn("size-1.5 rounded-full", STYLES[status].dot)} />
      {SUPPORT_QUERY_STATUS_LABELS[status]}
    </span>
  );
}
