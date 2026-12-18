import { EscalationReason, MessageAuthor, SupportQueryStatus } from "@/lib/enums";

export const SUPPORT_QUERY_STATUS_LABELS: Record<SupportQueryStatus, string> = {
  [SupportQueryStatus.OPEN]: "Abierta",
  [SupportQueryStatus.ESCALATED]: "Derivada",
  [SupportQueryStatus.IN_PROGRESS]: "En atención",
  [SupportQueryStatus.CLOSED]: "Cerrada",
};

export const ESCALATION_REASON_LABELS: Record<EscalationReason, string> = {
  [EscalationReason.CLIENT_REQUEST]: "Pedido del cliente",
  [EscalationReason.ASSISTANT_UNRESOLVED]: "El asistente no pudo resolverla",
  [EscalationReason.OUT_OF_TERM_CANCELLATION]: "Cancelación fuera de plazo",
};

export function authorName(author: MessageAuthor, clientName: string): string {
  if (author === MessageAuthor.TEAM) return "Equipo Conflux";
  if (author === MessageAuthor.ASSISTANT) return "Asistente Conflux";
  return clientName;
}

// The rating column of the support lists: empty until the query is closed.
export function ratingText(status: SupportQueryStatus, score?: number): string {
  if (status !== SupportQueryStatus.CLOSED) return "";
  return score === undefined ? "Sin calificar" : `${score} de 5`;
}

// "097": the number of a query, as the support list shows it.
export function formatQueryNumber(number: number): string {
  return String(number).padStart(3, "0");
}
