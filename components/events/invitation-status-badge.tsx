import { Badge } from "@/components/ui/badge";
import { InvitationStatus } from "@/lib/enums";

export const INVITATION_STATUS_LABELS: Record<InvitationStatus, string> = {
  [InvitationStatus.NOT_SENT]: "Sin enviar",
  [InvitationStatus.PENDING]: "Pendiente",
  [InvitationStatus.CONFIRMED]: "Confirmada",
  [InvitationStatus.DECLINED]: "Declinada",
  [InvitationStatus.CHECKED_IN]: "Acreditada",
  [InvitationStatus.VOIDED]: "Anulada",
};

const VARIANTS: Record<InvitationStatus, "confirmed" | "pending" | "rejected" | "draft" | "completed" | "cancelled"> = {
  [InvitationStatus.CONFIRMED]: "confirmed",
  [InvitationStatus.PENDING]: "pending",
  [InvitationStatus.DECLINED]: "rejected",
  [InvitationStatus.NOT_SENT]: "draft",
  [InvitationStatus.CHECKED_IN]: "completed",
  [InvitationStatus.VOIDED]: "cancelled",
};

// "(cliente)" marks a response the client loaded.
export function InvitationStatusBadge({ status, byClient = false }: { status: InvitationStatus; byClient?: boolean }) {
  return (
    <Badge variant={VARIANTS[status]} size="md" className="whitespace-nowrap">
      {INVITATION_STATUS_LABELS[status]}
      {byClient && " (cliente)"}
    </Badge>
  );
}
