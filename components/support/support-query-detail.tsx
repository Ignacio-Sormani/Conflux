"use client";

import { useActionState, useCallback, useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CalendarClock, CheckCircle2, ChevronLeft, Headset, MessagesSquare, UserRound } from "lucide-react";
import { BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { FormMessage } from "@/components/profile/form-message";
import { fieldProps, FormField } from "@/components/space-management/form-field";
import { CancelOutOfTermDialog } from "@/components/support/cancel-out-of-term-dialog";
import { ResolutionDialog } from "@/components/support/resolution-dialog";
import { authorName, ESCALATION_REASON_LABELS } from "@/components/support/support-labels";
import { SupportStatusBadge } from "@/components/support/support-status-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { InfoRow } from "@/components/work-screen/info-row";
import { SectionCard } from "@/components/work-screen/section-card";
import { cancelOutOfTermBooking, replyToQuery, takeQuery } from "@/lib/actions/support";
import type { SupportQueryDetail as Detail } from "@/lib/data/support";
import { formatNumericDate, formatSlotDateTime, formatTimeRange, formatWeekdayDate } from "@/lib/date-format";
import { BookingStatus, MessageAuthor, SupportQueryStatus } from "@/lib/enums";
import { cn } from "@/lib/utils";
import { DESCRIPTION_MAX_LENGTH, formErrors, supportMessageSchema } from "@/lib/validations";

function ReplyForm({ queryId }: { queryId: string }) {
  const [state, formAction, isPending] = useActionState(replyToQuery, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(supportMessageSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  return (
    <form action={formAction} onSubmit={validateFields} noValidate className="mt-5 space-y-3 border-t border-neutral-100 pt-5">
      <input type="hidden" name="queryId" value={queryId} />
      <FormField id="text" label="Mensaje" error={errors.text}>
        <Textarea
          {...fieldProps("text", errors, state?.fields?.text ?? "")}
          placeholder="Escribí tu mensaje..."
          maxLength={DESCRIPTION_MAX_LENGTH}
          rows={3}
        />
      </FormField>
      {!state?.errors && <FormMessage state={state} />}
      <div className="flex justify-end">
        <Button type="submit" disabled={isPending} loading={isPending} className="w-full sm:w-auto">
          Enviar
        </Button>
      </div>
    </form>
  );
}

// The Super Admin's view of a query: an escalated one is taken to attend it, one
// in progress is answered and resolved, and the rest are only read.
export function SupportQueryDetail({ query }: { query: Detail }) {
  const [isChanging, startChanging] = useTransition();
  const [resolving, setResolving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const closeResolution = useCallback(() => setResolving(false), []);
  const closeCancel = useCallback(() => setCancelling(false), []);

  // Only the Super Admin who took the query attends it; the rest only read it.
  const canAttend = query.status === SupportQueryStatus.IN_PROGRESS && query.attendedByMe;
  const isClosed = query.status === SupportQueryStatus.CLOSED;
  const canCancelBooking = canAttend &&query.booking?.status === BookingStatus.CONFIRMED;

  function run(action: () => Promise<{ success: boolean; message?: string }>) {
    startChanging(async () => {
      const result = await action();
      setCancelling(false);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="space-y-5">
      <Link
        href="/superadmin/support"
        className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-neutral-500 hover:text-primary-700"
      >
        <ChevronLeft className="size-4" />
        Volver a Soporte
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Consulta #{query.number}</h1>
            <SupportStatusBadge status={query.status} />
          </div>
          <p className="text-neutral-600">{query.subject}</p>
        </div>
        {query.status === SupportQueryStatus.ESCALATED && (
          <Button
            type="button"
            variant="gradient"
            disabled={isChanging}
            loading={isChanging}
            onClick={() => run(() => takeQuery(query.id))}
            className="w-full sm:w-auto"
          >
            <Headset className="size-4" />
            Atender consulta
          </Button>
        )}
        {canAttend && (
          <Button type="button" variant="success" onClick={() => setResolving(true)} className="w-full sm:w-auto">
            <CheckCircle2 className="size-4" />
            Registrar resolución
          </Button>
        )}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        <SectionCard icon={MessagesSquare} title="Conversación">
          <ol className="space-y-3">
            {query.messages.map((message) => (
              <li
                key={message.id}
                className={cn(
                  "rounded-xl p-3 text-sm",
                  message.author === MessageAuthor.TEAM ? "bg-primary-50 ring-1 ring-primary-100" : "bg-neutral-50"
                )}
              >
                <p className="font-semibold text-neutral-900">
                  {authorName(message.author, query.client.name)}{" "}
                  <span className="font-normal text-neutral-500 tabular-nums">({formatSlotDateTime(message.createdAt)})</span>
                </p>
                <p className="mt-1 whitespace-pre-line text-neutral-700">{message.text}</p>
              </li>
            ))}
          </ol>
          {canAttend && <ReplyForm queryId={query.id} />}
        </SectionCard>

        <div className="space-y-5">
          <SectionCard icon={UserRound} title="Datos">
            <dl className="divide-y divide-neutral-100">
              <InfoRow label="Cliente">{query.client.name}</InfoRow>
              <InfoRow label="Correo">{query.client.email}</InfoRow>
              <InfoRow label="Inicio">{formatNumericDate(query.createdAt)}</InfoRow>
              <InfoRow label="Derivada">{query.escalatedAt ? formatNumericDate(query.escalatedAt) : "No"}</InfoRow>
              {query.escalationReason && <InfoRow label="Motivo">{ESCALATION_REASON_LABELS[query.escalationReason]}</InfoRow>}
              {query.superadminName && <InfoRow label="Atiende">{query.superadminName}</InfoRow>}
            </dl>
          </SectionCard>

          {query.booking && (
            <SectionCard icon={CalendarClock} title="Reserva asociada">
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-medium text-neutral-900">{query.booking.spaceName}</p>
                  <p className="text-neutral-700 tabular-nums">
                    {formatWeekdayDate(query.booking.startsAt, true)} |{" "}
                    {formatTimeRange(query.booking.startsAt, query.booking.endsAt)}
                  </p>
                </div>
                <BookingStatusBadge status={query.booking.status} />
                {canCancelBooking && (
                  <Button type="button" variant="destructive" onClick={() => setCancelling(true)} className="w-full">
                    Cancelar reserva
                  </Button>
                )}
              </div>
            </SectionCard>
          )}

          {isClosed && (
            <SectionCard icon={CheckCircle2} title="Resolución">
              <dl className="divide-y divide-neutral-100">
                {query.resolvedAt && (
                  <InfoRow label="Fecha de resolución">
                    {formatNumericDate(query.resolvedAt)} ({query.closedByClient ? "confirmada por el cliente" : "registrada por el equipo"})
                  </InfoRow>
                )}
                {query.resolution && <InfoRow label="Resolución">{query.resolution}</InfoRow>}
                <InfoRow label="Calificación">
                  {query.score === undefined ? "Sin calificar" : `${query.score} de 5`}
                  {query.ratingComment && ` - "${query.ratingComment}"`}
                </InfoRow>
              </dl>
            </SectionCard>
          )}
        </div>
      </div>

      <ResolutionDialog queryId={query.id} open={resolving} onClose={closeResolution} />
      {query.booking && (
        <CancelOutOfTermDialog
          booking={query.booking}
          open={cancelling}
          isPending={isChanging}
          onConfirm={() => run(() => cancelOutOfTermBooking(query.id))}
          onClose={closeCancel}
        />
      )}
    </div>
  );
}
