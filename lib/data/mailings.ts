import type { Types } from "mongoose";
import { requireRole } from "@/lib/auth-guard";
import { countConfirmed, guestListAccess } from "@/lib/data/guests";
import { connectToDB } from "@/lib/database";
import { CommunicationType, InvitationStatus, UserRole } from "@/lib/enums";
import { fillTemplate } from "@/lib/guest-mailing/guest-message";
import { findCurrentSubscription } from "@/lib/plan-access";
import { Event, Guest, MessageTemplate, type EventDocument, type IMessageTemplateSchema } from "@/models";

// EventosController: the reads of the guest mailings (cu3).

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

// contarPorEstado
function countByStatus(event: EventDocument, status: InvitationStatus) {
  return Guest.countDocuments({ event: event._id, status });
}

// obtenerOpcionesInvitacion(idEvento)
export async function getInvitationOptions(eventId: string): Promise<InvitationOptions | null> {
  const found = await findEventWithAccess(eventId);
  if (!found?.access.canSendInvitations) return null;
  const { event } = found;

  const [notSent, pending, templates] = await Promise.all([
    countByStatus(event, InvitationStatus.NOT_SENT),
    countByStatus(event, InvitationStatus.PENDING),
    findTemplates(event, [CommunicationType.INVITATION]),
  ]);
  return { notSent, pending, templates };
}

// obtenerOpcionesComunicacion(idEvento)
export async function getCommunicationOptions(eventId: string): Promise<CommunicationOptions | null> {
  const found = await findEventWithAccess(eventId);
  if (!found?.access.canSendCommunication) return null;
  const { event } = found;

  const [pending, confirmed, templates] = await Promise.all([
    countByStatus(event, InvitationStatus.PENDING),
    countConfirmed(event._id),
    findTemplates(event, [CommunicationType.REMINDER, CommunicationType.UPDATE]),
  ]);
  return { closed: event.acceptsCheckIn(new Date()), pending, confirmed, templates };
}
