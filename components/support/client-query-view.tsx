"use client";

import { useCallback, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronLeft, Headset, MessagesSquare, Plus, Star } from "lucide-react";
import { CloseQueryDialog } from "@/components/support/close-query-dialog";
import { ConversationMessages, MessageForm } from "@/components/support/conversation";
import { HumanAttentionDialog } from "@/components/support/human-attention-dialog";
import { SupportStatusBadge } from "@/components/support/support-status-badge";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/work-screen/info-row";
import { SectionCard } from "@/components/work-screen/section-card";
import { confirmResolution, prepareHumanAttention, requestHumanAttention, sendMessage } from "@/lib/actions/support";
import type { ClientQueryDetail } from "@/lib/data/support";
import { formatNumericDate } from "@/lib/date-format";
import { EscalationReason, MessageAuthor, SupportQueryStatus } from "@/lib/enums";
import { offersHumanHelp } from "@/lib/support/fixed-replies";

export function SupportBackLink() {
  return (
    <Link
      href="/client/support"
      className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-neutral-500 hover:text-primary-700"
    >
      <ChevronLeft className="size-4" />
      Soporte
    </Link>
  );
}

export function QueryHeading({ query }: { query: Pick<ClientQueryDetail, "number" | "subject" | "status"> }) {
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Consulta #{query.number}</h1>
        <SupportStatusBadge status={query.status} />
      </div>
      <p className="text-neutral-600">{query.subject}</p>
    </div>
  );
}

// CU-004-007: the query in the screen of its status, open (P-002), escalated or
// in progress (P-002d) or closed (P-006).
export function ClientQueryView({ query }: { query: ClientQueryDetail }) {
  const router = useRouter();
  const [isChanging, startChanging] = useTransition();
  const [escalationReason, setEscalationReason] = useState<EscalationReason | null>(null);
  const [closing, setClosing] = useState(false);
  const closeEscalation = useCallback(() => setEscalationReason(null), []);
  const closeClosing = useCallback(() => setClosing(false), []);

  const isOpen = query.status === SupportQueryStatus.OPEN;
  const isClosed = query.status === SupportQueryStatus.CLOSED;
  const lastMessage = query.messages.at(-1);
  const assistantOffers =
    isOpen && lastMessage?.author === MessageAuthor.ASSISTANT && offersHumanHelp(lastMessage.text);

  // CU-004-004: prepararAtencionHumana, then the confirmation dialog.
  function askForPerson(reason: EscalationReason) {
    startChanging(async () => {
      const result = await prepareHumanAttention(query.id);
      if (result.success) {
        setEscalationReason(reason);
      } else {
        toast.error(result.message);
      }
    });
  }

  function escalate() {
    if (!escalationReason) return;
    startChanging(async () => {
      const result = await requestHumanAttention(query.id, escalationReason);
      setEscalationReason(null);
      if (!result.success) toast.error(result.message);
    });
  }

  // CU-004-005: closing leads to the rating screen.
  function close() {
    startChanging(async () => {
      const result = await confirmResolution(query.id);
      if (result.success) {
        router.push(`/client/support/${query.id}/rate`);
      } else {
        setClosing(false);
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="space-y-5">
      <SupportBackLink />
      <QueryHeading query={query} />

      {!isOpen && !isClosed && (
        <div className="flex items-start gap-3 rounded-2xl bg-secondary-50 p-4 ring-1 ring-secondary-100">
          <Headset className="mt-0.5 size-5 shrink-0 text-secondary-600" />
          <div className="text-sm">
            <p className="font-semibold text-neutral-900">Tu consulta la atiende el equipo de Conflux.</p>
            <p className="text-neutral-700">Te avisamos en la plataforma y por correo cuando haya respuesta.</p>
          </div>
        </div>
      )}

      <SectionCard icon={MessagesSquare} title="Conversación">
        <div className="space-y-5">
          <ConversationMessages
            messages={query.messages}
            offer={
              assistantOffers && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isChanging}
                  onClick={() => askForPerson(EscalationReason.ASSISTANT_UNRESOLVED)}
                >
                  Hablar con una persona
                </Button>
              )
            }
          />
          {!isClosed && <MessageForm action={sendMessage} queryId={query.id} />}
        </div>
      </SectionCard>

      {!isClosed && (
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          {isOpen ? (
            <Button
              type="button"
              variant="outline"
              disabled={isChanging}
              onClick={() => askForPerson(EscalationReason.CLIENT_REQUEST)}
              className="w-full sm:w-auto"
            >
              Hablar con una persona
            </Button>
          ) : (
            <span />
          )}
          <Button type="button" variant="success" onClick={() => setClosing(true)} className="w-full sm:w-auto">
            Mi consulta está resuelta
          </Button>
        </div>
      )}

      {isClosed && (
        <SectionCard icon={Star} title="Resolución">
          <dl className="divide-y divide-neutral-100">
            {query.resolvedAt && (
              <InfoRow label="Fecha de resolución">
                {formatNumericDate(query.resolvedAt)}
                {query.closedByClient && " (confirmada por vos)"}
              </InfoRow>
            )}
            {query.resolution && <InfoRow label="Resolución del equipo">{query.resolution}</InfoRow>}
            <InfoRow label="Derivada al equipo de Conflux">{query.isEscalated ? "Sí" : "No"}</InfoRow>
            {query.score !== undefined && <InfoRow label="Tu calificación">{query.score} de 5</InfoRow>}
          </dl>
          {query.score === undefined && (
            <Button asChild variant="gradient" className="mt-4 w-full sm:w-auto">
              <Link href={`/client/support/${query.id}/rate`}>
                <Star className="size-4" />
                Calificar la atención
              </Link>
            </Button>
          )}
          <div className="mt-5 flex flex-col gap-2 border-t border-neutral-100 pt-4 text-sm text-neutral-700 sm:flex-row sm:items-center sm:justify-between">
            <p>Esta consulta está cerrada.</p>
            <Button asChild variant="outline" className="w-full sm:w-auto">
              <Link href="/client/support/new">
                <Plus className="size-4" />
                Nueva consulta
              </Link>
            </Button>
          </div>
        </SectionCard>
      )}

      <HumanAttentionDialog
        number={query.number}
        open={escalationReason !== null}
        isPending={isChanging}
        onConfirm={escalate}
        onClose={closeEscalation}
      />
      <CloseQueryDialog number={query.number} open={closing} isPending={isChanging} onConfirm={close} onClose={closeClosing} />
    </div>
  );
}
