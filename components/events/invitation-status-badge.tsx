import { BADGE } from "@/components/work-screen/badge-styles";
import { InvitationStatus } from "@/lib/enums";
import { cn } from "@/lib/utils";

export const INVITATION_STATUS_LABELS: Record<InvitationStatus, string> = {
  [InvitationStatus.NOT_SENT]: "Sin enviar",
  [InvitationStatus.PENDING]: "Pendiente",
  [InvitationStatus.CONFIRMED]: "Confirmada",
  [InvitationStatus.DECLINED]: "Declinada",
  [InvitationStatus.CHECKED_IN]: "Acreditada",
  [InvitationStatus.VOIDED]: "Anulada",
};

const STYLES: Record<InvitationStatus, string> = {
  [InvitationStatus.NOT_SENT]: "bg-neutral-100 text-neutral-700 ring-neutral-200",
  [InvitationStatus.PENDING]: "bg-warning-50 text-warning-700 ring-warning-200",
  [InvitationStatus.CONFIRMED]: "bg-primary-50 text-primary-700 ring-primary-200",
  [InvitationStatus.DECLINED]: "bg-error-50 text-error-700 ring-error-200",
  [InvitationStatus.CHECKED_IN]: "bg-success-50 text-success-700 ring-success-200",
  [InvitationStatus.VOIDED]: "bg-neutral-100 text-neutral-500 ring-neutral-200",
};

// "(cliente)" marks a response the client loaded.
export function InvitationStatusBadge({ status, byClient = false }: { status: InvitationStatus; byClient?: boolean }) {
  return (
    <span className={cn(BADGE, "ring-1", STYLES[status])}>
      {INVITATION_STATUS_LABELS[status]}
      {byClient && " (cliente)"}
    </span>
  );
}
