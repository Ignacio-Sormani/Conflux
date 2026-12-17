"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangle, Mail, Send } from "lucide-react";
import { MailingReview } from "@/components/events/mailing-review";
import { FormField } from "@/components/space-management/form-field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { DialogIcon } from "@/components/work-screen/dialog-icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SectionCard } from "@/components/work-screen/section-card";
import { prepareMailing, sendCommunication, sendInvitations, type ReviewData } from "@/lib/actions/mailings";
import type { TemplateOption } from "@/lib/data/mailings";
import { formatNumericDate, formatTime } from "@/lib/date-format";
import { CommunicationType } from "@/lib/enums";
import { DESCRIPTION_MAX_LENGTH, fieldErrors, mailingMessageSchema, TEXT_MAX_LENGTH, type MailingKind } from "@/lib/validations";

export interface MailingGroup {
  kind: MailingKind;
  label: string;
  count: number;
}

const TEMPLATE_TYPE: Record<MailingKind, CommunicationType> = {
  INVITATION: CommunicationType.INVITATION,
  RESEND: CommunicationType.INVITATION,
  REMINDER: CommunicationType.REMINDER,
  UPDATE: CommunicationType.UPDATE,
};

const REVIEW_TYPE_LABELS: Record<MailingKind, string> = {
  INVITATION: "Invitación a los invitados sin invitación",
  RESEND: "Reenvío de invitación a los pendientes",
  REMINDER: "Recordatorio a los pendientes de respuesta",
  UPDATE: "Novedad a los confirmados",
};

const NOTE =
  "El mensaje incluye el enlace a la página del evento y el código personal de cada invitado y, con el plan Profesional, la indicación de presentarlo al ingresar.";

function sentMessage(isInvitation: boolean, sent: number) {
  if (isInvitation) return sent === 1 ? "Se envió 1 invitación." : `Se enviaron ${sent} invitaciones.`;
  return sent === 1 ? "Se envió 1 mensaje." : `Se enviaron ${sent} mensajes.`;
}

// P-004 and P-005: the client picks the recipients and the template and adjusts
// the text; "Revisar envío" opens the review (P-006) on the same screen, so
// "Volver" keeps what was loaded.
export function MailingForm({
  eventId,
  isInvitation,
  groups,
  templates,
}: {
  eventId: string;
  isInvitation: boolean;
  groups: MailingGroup[];
  templates: TemplateOption[];
}) {
  const router = useRouter();
  const listHref = `/client/events/${eventId}/guests`;

  const templatesOf = (kind: MailingKind) => templates.filter((template) => template.type === TEMPLATE_TYPE[kind]);
  const firstKind = (groups.find((group) => group.count > 0) ?? groups[0]).kind;
  const [kind, setKind] = useState<MailingKind>(firstKind);
  const [template, setTemplate] = useState<TemplateOption | undefined>(templatesOf(firstKind)[0]);
  const [subject, setSubject] = useState(template?.subject ?? "");
  const [message, setMessage] = useState(template?.message ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [review, setReview] = useState<ReviewData | null>(null);
  const [updateSentAt, setUpdateSentAt] = useState<string | null>(null);
  const [isPreparing, startPreparing] = useTransition();
  const [isSending, startSending] = useTransition();

  function chooseTemplate(next: TemplateOption | undefined) {
    setTemplate(next);
    setSubject(next?.subject ?? "");
    setMessage(next?.message ?? "");
  }

  function chooseKind(next: MailingKind) {
    setKind(next);
    if (TEMPLATE_TYPE[next] !== TEMPLATE_TYPE[kind]) chooseTemplate(templatesOf(next)[0]);
  }

  function prepare() {
    const validated = mailingMessageSchema.safeParse({ subject, message });
    setErrors(validated.success ? {} : fieldErrors(validated.error));
    if (!validated.success || !template) return;

    startPreparing(async () => {
      const result = await prepareMailing(eventId, kind, template.id, subject, message);
      if (result.success) {
        setReview(result.review);
      } else if (result.updateSentAt) {
        setUpdateSentAt(result.updateSentAt);
      } else if (result.errors) {
        setErrors(result.errors);
      } else if (result.message) {
        toast.error(result.message);
      }
    });
  }

  function send() {
    if (!review || !template) return;
    startSending(async () => {
      const result = isInvitation
        ? await sendInvitations(eventId, kind === "RESEND", review.recipientIds, template.id, subject, message)
        : await sendCommunication(eventId, kind, review.recipientIds, template.id, subject, message);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      toast.success(sentMessage(isInvitation, result.sent ?? 0));
      router.push(listHref);
    });
  }

  if (review && template) {
    return (
      <MailingReview
        typeLabel={REVIEW_TYPE_LABELS[kind]}
        templateName={template.name}
        review={review}
        isSending={isSending}
        onBack={() => setReview(null)}
        onSend={send}
      />
    );
  }

  const title = isInvitation ? "Enviar invitaciones" : "Enviar comunicación";
  const noRecipients = isInvitation && groups.every((group) => group.count === 0);

  return (
    <SectionCard icon={isInvitation ? Send : Mail} title={title} className="mx-auto max-w-3xl">
      <div className="space-y-5">
      {noRecipients ? (
        <p className="text-sm text-neutral-600">No hay invitados a quienes enviar la invitación.</p>
      ) : (
        <div className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-neutral-700">{isInvitation ? "Destinatarios" : "Tipo"}</legend>
            <RadioGroup value={kind} onValueChange={(value) => chooseKind(value as MailingKind)}>
              {groups.map((group) => (
                <div key={group.kind} className="flex min-h-10 items-center gap-2">
                  <RadioGroupItem value={group.kind} id={`group-${group.kind}`} disabled={group.count === 0} />
                  <Label htmlFor={`group-${group.kind}`} className="text-sm text-neutral-800">
                    {group.label} ({group.count})
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </fieldset>

          <FormField id="template" label="Plantilla">
            <Select
              value={template?.id ?? ""}
              onValueChange={(id) => chooseTemplate(templates.find((option) => option.id === id))}
            >
              <SelectTrigger id="template" className="h-12 w-full rounded-lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {templatesOf(kind).map((option) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField id="subject" label="Asunto" error={errors.subject}>
            <Input
              id="subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              maxLength={TEXT_MAX_LENGTH}
              inputSize="lg"
              aria-invalid={Boolean(errors.subject)}
            />
          </FormField>

          <FormField id="message" label="Mensaje" error={errors.message}>
            <Textarea
              id="message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={DESCRIPTION_MAX_LENGTH}
              rows={5}
              aria-invalid={Boolean(errors.message)}
            />
          </FormField>

          {isInvitation && <p className="text-sm text-neutral-600">{NOTE}</p>}
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button asChild variant="ghost" size="lg">
          <Link href={listHref}>Cancelar</Link>
        </Button>
        {!noRecipients && (
          <Button
            type="button"
            variant="gradient"
            size="lg"
            disabled={isPreparing || !template}
            loading={isPreparing}
            onClick={prepare}
          >
            Revisar envío
          </Button>
        )}
      </div>

      <AlertDialog open={updateSentAt !== null} onOpenChange={(open) => !open && setUpdateSentAt(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <DialogIcon icon={AlertTriangle} tone="warning" />
            <AlertDialogTitle>No se puede enviar la novedad</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                {updateSentAt && (
                  <p>
                    Ya se envió una novedad a los confirmados hoy, {formatNumericDate(updateSentAt)} a las{" "}
                    {formatTime(updateSentAt)}.
                  </p>
                )}
                <p>Las novedades se limitan a una por día. Podés enviar la siguiente a partir de mañana.</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Volver</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      </div>
    </SectionCard>
  );
}
