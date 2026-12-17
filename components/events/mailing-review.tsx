import { ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DETAIL_TABLE } from "@/components/work-screen/info-row";
import { SectionCard } from "@/components/work-screen/section-card";
import { cn } from "@/lib/utils";
import type { ReviewData } from "@/lib/actions/mailings";
import { EVENT_PAGE_LABEL } from "@/lib/guest-mailing/guest-message";

function guestCount(count: number) {
  return `${count} ${count === 1 ? "invitado" : "invitados"}`;
}

// P-006: what the client checks before sending, shared by invitations and communications.
export function MailingReview({
  typeLabel,
  templateName,
  review,
  isSending,
  onBack,
  onSend,
}: {
  typeLabel: string;
  templateName: string;
  review: ReviewData;
  isSending: boolean;
  onBack: () => void;
  onSend: () => void;
}) {
  const { preview, excluded } = review;
  const recipients = review.recipientIds.length;

  return (
    <SectionCard icon={ClipboardCheck} title="Revisar envío" className="mx-auto w-full max-w-3xl flex-1">
      <div className="space-y-5">
      <div className="space-y-1 text-sm text-neutral-700">
        <p>Tipo: {typeLabel}</p>
        <p>Plantilla: {templateName}</p>
        <p>
          Se envía a <span className="font-semibold text-neutral-900">{guestCount(recipients)}</span>
        </p>
      </div>

      {recipients === 0 && (
        <p className="rounded-xl bg-warning-50 p-4 text-sm font-medium text-warning-800 ring-1 ring-warning-200">
          No hay destinatarios que puedan recibir el envío.
        </p>
      )}

      {excluded.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-neutral-900">No se envía a {guestCount(excluded.length)}:</p>
          <div className="overflow-x-auto">
            <table className={cn(DETAIL_TABLE, "table-fixed")}>
              <thead className="border-b border-neutral-200">
                <tr>
                  <th>Invitado</th>
                  <th>Motivo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {excluded.map((guest, index) => (
                  <tr key={index}>
                    <td className="font-medium text-neutral-900">{guest.name}</td>
                    <td className="text-neutral-700">{guest.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm font-semibold text-neutral-900">Vista previa</p>
        <div className="space-y-3 rounded-xl bg-neutral-50 p-4 text-sm text-neutral-800 ring-1 ring-neutral-200">
          <p>
            <span className="font-semibold">Asunto:</span> {preview.subject}
          </p>
          <hr className="border-neutral-200" />
          <p>{preview.greeting}</p>
          <p className="whitespace-pre-line">{preview.message}</p>
          {preview.link && (
            <span className="inline-flex rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white">
              {EVENT_PAGE_LABEL}
            </span>
          )}
          {preview.code && (
            <p>
              Tu código: <span className="font-mono font-bold tracking-widest">{preview.code}</span>
            </p>
          )}
          {preview.checkInNote && <p>{preview.checkInNote}</p>}
          <hr className="border-neutral-200" />
          <p className="text-xs text-neutral-500">{preview.signature}</p>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" size="lg" disabled={isSending} onClick={onBack}>
          Volver
        </Button>
        <Button
          type="button"
          variant="gradient"
          size="lg"
          disabled={recipients === 0 || isSending}
          loading={isSending}
          onClick={onSend}
        >
          Enviar
        </Button>
      </div>
      </div>
    </SectionCard>
  );
}
