import type { Types } from "mongoose";
import { requireRole } from "@/lib/auth-guard";
import { guestListAccess } from "@/lib/data/guests";
import { connectToDB } from "@/lib/database";
import { CommunicationType, UserRole } from "@/lib/enums";
import { createMailing } from "@/lib/guest-mailing/create-mailing";
import { fillTemplate } from "@/lib/guest-mailing/guest-message";
import { findCurrentSubscription } from "@/lib/plan-access";
import type { MailingKind } from "@/lib/validations";
import { Event, MessageTemplate, type EventDocument, type IMessageTemplateSchema } from "@/models";

// EventosController: the reads of the guest mailings.

type LeanTemplate = IMessageTemplateSchema & { _id: Types.ObjectId };

export interface TemplateOption {
  id: string;
  name: string;
  type: CommunicationType;
  subject: string;
  message: string;
}

// OpcionesEnvio
export interface InvitationOptions {
  notSent: number;
  pending: number;
  templates: TemplateOption[];
}

export interface CommunicationOptions {
  // Once check-in opens only the update is offered.
  closed: boolean;
  pending: number;
  confirmed: number;
  templates: TemplateOption[];
}

async function findEventWithAccess(eventId: string) {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return null;
  await connectToDB();
  const event = await Event.findOne({ _id: eventId, client: client.id });
  if (!event) return null;
  return { event, access: guestListAccess(event, await findCurrentSubscription(client.id), new Date()) };
}

// buscarPorTipos: the client sees the template with the data of this event.
async function findTemplates(event: EventDocument, types: CommunicationType[]): Promise<TemplateOption[]> {
  const templates = await MessageTemplate.find({ type: { $in: types } })
    .collation({ locale: "es" })
    .sort({ name: 1 })
    .lean<LeanTemplate[]>();
  return templates.map((template) => ({
    id: template._id.toString(),
    name: template.name,
    type: template.type,
    subject: fillTemplate(template.subject, event),
    message: fillTemplate(template.body, event),
  }));
}

// prepararEnvio: the recipients are those the mailing would reach, not every guest in its status.
async function countRecipients(event: EventDocument, kind: MailingKind, template: TemplateOption | undefined) {
  if (!template) return 0;
  const review = await createMailing(kind, event, template, false).prepare(template.subject, template.message);
  return review?.recipients.length ?? 0;
}

// obtenerOpcionesInvitacion(idEvento)
export async function getInvitationOptions(eventId: string): Promise<InvitationOptions | null> {
  const found = await findEventWithAccess(eventId);
  if (!found?.access.canSendInvitations) return null;
  const { event } = found;

  const templates = await findTemplates(event, [CommunicationType.INVITATION]);
  const [notSent, pending] = await Promise.all([
    countRecipients(event, "INVITATION", templates[0]),
    countRecipients(event, "RESEND", templates[0]),
  ]);
  return { notSent, pending, templates };
}

// obtenerOpcionesComunicacion(idEvento)
export async function getCommunicationOptions(eventId: string): Promise<CommunicationOptions | null> {
  const found = await findEventWithAccess(eventId);
  if (!found?.access.canSendCommunication) return null;
  const { event } = found;

  const templates = await findTemplates(event, [CommunicationType.REMINDER, CommunicationType.UPDATE]);
  const [pending, confirmed] = await Promise.all([
    countRecipients(event, "REMINDER", templates.find((template) => template.type === CommunicationType.REMINDER)),
    countRecipients(event, "UPDATE", templates.find((template) => template.type === CommunicationType.UPDATE)),
  ]);
  return { closed: event.acceptsCheckIn(new Date()), pending, confirmed, templates };
}
