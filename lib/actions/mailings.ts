"use server";

import { revalidatePath } from "next/cache";
import type { z as zod } from "zod";
import type { ActionResponse } from "@/lib/actions/types";
import { requireRole } from "@/lib/auth-guard";
import { guestListAccess, type GuestListAccess } from "@/lib/data/guests";
import { connectToDB } from "@/lib/database";
import { CommunicationType, UserRole } from "@/lib/enums";
import type { GuestMailing, MailingTemplate } from "@/lib/guest-mailing/guest-mailing";
import { eventPageLink, guestMessage, type GuestMessage } from "@/lib/guest-mailing/guest-message";
import { InvitationMailing } from "@/lib/guest-mailing/invitation-mailing";
import { ReminderMailing } from "@/lib/guest-mailing/reminder-mailing";
import { UpdateMailing } from "@/lib/guest-mailing/update-mailing";
import { generateCode } from "@/lib/invitation-code";
import { findCurrentSubscription, planIncludes } from "@/lib/plan-access";
import {
  fieldErrors,
  guestCommunicationTypeSchema,
  guestMailingTypeSchema,
  MAILING_TEMPLATE_TYPE,
  mailingMessageSchema,
  objectIdSchema,
  type MailingKind,
} from "@/lib/validations";
import { Communication, Event, MessageTemplate, type EventDocument } from "@/models";

// EventosController: the guest mailings of an event (cu3). It picks the
// mailing by the group the client chose and calls its template methods.

export interface ReviewData {
  recipientCount: number;
  excluded: { name: string; reason: string }[];
  // The message as the first recipient receives it.
  preview: GuestMessage;
}

export type PrepareResponse =
  | { success: true; review: ReviewData }
  | { success: false; message?: string; errors?: Record<string, string>; updateSentAt?: string };

export type SendResponse = ActionResponse & { sent?: number };

const NOT_ALLOWED = "No autorizado";

type GuestMailingType = zod.infer<typeof guestMailingTypeSchema>;

const ACCESS: Record<MailingKind, keyof GuestListAccess> = {
  INVITATION: "canSendInvitations",
  RESEND: "canSendInvitations",
  REMINDER: "canSendCommunication",
  UPDATE: "canSendCommunication",
};

const MAILINGS: Record<
  MailingKind,
  (event: EventDocument, template: MailingTemplate, withCheckInNote: boolean) => GuestMailing
> = {
  INVITATION: (event, template, withCheckInNote) => new InvitationMailing(event, template, false, withCheckInNote),
  RESEND: (event, template, withCheckInNote) => new InvitationMailing(event, template, true, withCheckInNote),
  REMINDER: (event, template) => new ReminderMailing(event, template),
  UPDATE: (event, template) => new UpdateMailing(event, template),
};

function mailingKind(type: GuestMailingType, resend: boolean): MailingKind {
  if (type === CommunicationType.INVITATION) return resend ? "RESEND" : "INVITATION";
  return type === CommunicationType.REMINDER ? "REMINDER" : "UPDATE";
}

// The mailing the client asked for, on an event of theirs that allows it.
async function loadMailing(clientId: string, eventId: string, kind: MailingKind, templateId: string) {
  const event = await Event.findOne({ _id: eventId, client: clientId });
  if (!event) return null;
  const subscription = await findCurrentSubscription(clientId);
  if (!guestListAccess(event, subscription, new Date())[ACCESS[kind]]) return null;

  const template = await MessageTemplate.findOne({ _id: templateId, type: MAILING_TEMPLATE_TYPE[kind] }).lean();
  if (!template) return null;
  const mailingTemplate = { id: template._id.toString(), name: template.name };
  return { event, mailing: MAILINGS[kind](event, mailingTemplate, planIncludes(subscription, "checkIn")) };
}

// prepararEnvio(idEvento, tipo, reenvio, idPlantilla, asunto, mensaje): stores nothing.
export async function prepareMailing(
  eventId: string,
  type: CommunicationType,
  resend: boolean,
  templateId: string,
  subject: string,
  message: string
): Promise<PrepareResponse> {
  const client = await requireRole(UserRole.CLIENT);
  const parsedType = guestMailingTypeSchema.safeParse(type);
  if (!client || !parsedType.success || !objectIdSchema.safeParse(eventId).success || !objectIdSchema.safeParse(templateId).success) {
    return { success: false, message: NOT_ALLOWED };
  }
  const validated = mailingMessageSchema.safeParse({ subject, message });
  if (!validated.success) return { success: false, errors: fieldErrors(validated.error) };

  const kind = mailingKind(parsedType.data, resend === true);
  await connectToDB();
  const loaded = await loadMailing(client.id, eventId, kind, templateId);
  if (!loaded) return { success: false, message: NOT_ALLOWED };

  const review = await loaded.mailing.prepare(validated.data.subject, validated.data.message);
  if (!review) {
    // buscarUltimaNovedad: only the update has a limit the client is told about.
    if (kind === "UPDATE") {
      const last = await Communication.findOne({ event: loaded.event._id, type: CommunicationType.UPDATE })
        .sort({ sentAt: -1 })
        .lean();
      if (last) return { success: false, updateSentAt: last.sentAt.toISOString() };
    }
    return { success: false, message: NOT_ALLOWED };
  }

  // A guest without a code yet shows a sample one: the codes are generated when the invitation is sent.
  const first = review.recipients[0] ?? review.excluded[0]?.guest;
  const code = first?.code ?? generateCode();
  return {
    success: true,
    review: {
      recipientCount: review.recipients.length,
      excluded: review.excluded.map(({ guest, reason }) => ({ name: `${guest.firstname} ${guest.lastname}`, reason })),
      preview: guestMessage(review.preview, { firstname: first?.firstname ?? "", code }, eventPageLink(eventId, code)),
    },
  };
}

// The group is worked out again when sending, so the mailing reaches the
// guests who can receive it at that moment.
async function confirmMailing(
  eventId: string,
  kind: MailingKind | null,
  templateId: string,
  subject: string,
  message: string
): Promise<SendResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client || !kind || !objectIdSchema.safeParse(eventId).success || !objectIdSchema.safeParse(templateId).success) {
    return { success: false, message: NOT_ALLOWED };
  }
  const validated = mailingMessageSchema.safeParse({ subject, message });
  if (!validated.success) return { success: false, message: NOT_ALLOWED };

  try {
    await connectToDB();
    const loaded = await loadMailing(client.id, eventId, kind, templateId);
    const review = await loaded?.mailing.prepare(validated.data.subject, validated.data.message);
    if (!loaded || !review) return { success: false, message: NOT_ALLOWED };

    if (review.recipients.length === 0) return { success: false, message: "No hay destinatarios que puedan recibir el envío." };

    const result = await loaded.mailing.confirm(review);
    revalidatePath(`/client/events/${eventId}/guests`);
    return { success: true, sent: result.sent };
  } catch {
    return { success: false, message: "No se pudo realizar el envío" };
  }
}

// enviarInvitaciones(idEvento, reenvio, idPlantilla, asunto, mensaje)
export async function sendInvitations(
  eventId: string,
  resend: boolean,
  templateId: string,
  subject: string,
  message: string
): Promise<SendResponse> {
  return confirmMailing(eventId, resend === true ? "RESEND" : "INVITATION", templateId, subject, message);
}

// enviarComunicacion(idEvento, tipo, idPlantilla, asunto, mensaje)
export async function sendCommunication(
  eventId: string,
  type: CommunicationType,
  templateId: string,
  subject: string,
  message: string
): Promise<SendResponse> {
  const parsedType = guestCommunicationTypeSchema.safeParse(type);
  const kind = parsedType.success ? mailingKind(parsedType.data, false) : null;
  return confirmMailing(eventId, kind, templateId, subject, message);
}
