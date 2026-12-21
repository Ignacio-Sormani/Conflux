"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionResponse } from "@/lib/actions/types";
import { requireRole } from "@/lib/auth-guard";
import { countConfirmed, guestListAccess } from "@/lib/data/guests";
import { connectToDB } from "@/lib/database";
import { sendEmail } from "@/lib/email";
import { CommunicationType, GuestResponse, InvitationStatus, UserRole } from "@/lib/enums";
import { getFormFields } from "@/lib/form-fields";
import { emailText, fillTemplate, guestMessage } from "@/lib/guest-mailing/guest-message";
import { checkResponse } from "@/lib/guest-response";
import { findCurrentSubscription } from "@/lib/plan-access";
import { fieldErrors, guestResponseSchema, guestSchema, objectIdSchema } from "@/lib/validations";
import { Communication, Event, Guest, MessageTemplate, type EventDocument } from "@/models";

// EventosController: the changes to the guest list of an event.

export type ResponseActionResponse = ActionResponse & { capacityReached?: { confirmed: number } };

export interface GuestRemoval {
  received: boolean;
  notifyVoiding: boolean;
}

const GUEST_FIELDS = ["firstname", "lastname", "email", "phone", "description"] as const;
const DUPLICATE_EMAIL = "El correo ya corresponde a otro invitado del evento.";
const NOT_ALLOWED = "No autorizado";

function guestsPath(eventId: string) {
  return `/client/events/${eventId}/guests`;
}

// The event of the signed-in client and what its guest list allows now.
async function findEventWithAccess(eventId: string, clientId: string) {
  const event = await Event.findOne({ _id: eventId, client: clientId });
  if (!event) return null;
  return { event, access: guestListAccess(event, await findCurrentSubscription(clientId), new Date()) };
}

// A guest that was not removed, of an event of the signed-in client.
async function findGuestWithAccess(guestId: string, clientId: string) {
  const guest = await Guest.findOne({ _id: guestId, status: { $ne: InvitationStatus.VOIDED } });
  if (!guest) return null;
  const found = await findEventWithAccess(guest.event.toString(), clientId);
  return found && { guest, ...found };
}

// buscarPorEmail: removed guests do not count for a repeated email.
function emailTaken(event: EventDocument, email: string | undefined, exceptGuestId?: string) {
  if (!email) return Promise.resolve(false);
  return Guest.exists({
    event: event._id,
    email,
    status: { $ne: InvitationStatus.VOIDED },
    ...(exceptGuestId && { _id: { $ne: exceptGuestId } }),
  }).then(Boolean);
}

// registrarInvitado(idEvento, datosInvitado)
export async function registerGuest(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return { success: false, message: NOT_ALLOWED };

  const parsedEventId = objectIdSchema.safeParse(formData.get("eventId"));
  if (!parsedEventId.success) return { success: false, message: "Evento no encontrado" };
  const eventId = parsedEventId.data;

  const fields = getFormFields(formData, GUEST_FIELDS);
  const validated = guestSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    await connectToDB();
    const found = await findEventWithAccess(eventId, client.id);
    if (!found?.access.canAdd) return { success: false, message: NOT_ALLOWED, fields };

    if (await emailTaken(found.event, validated.data.email)) {
      return { success: false, errors: { email: DUPLICATE_EMAIL }, fields };
    }
    await Guest.create({ ...validated.data, event: found.event._id });
  } catch {
    return { success: false, message: "No se pudo agregar el invitado", fields };
  }

  revalidatePath(guestsPath(eventId));
  redirect(`${guestsPath(eventId)}?saved=created`);
}

// actualizarInvitado(idInvitado, datosInvitado): the status and the code do not change.
export async function updateGuest(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return { success: false, message: NOT_ALLOWED };

  const parsedGuestId = objectIdSchema.safeParse(formData.get("id"));
  if (!parsedGuestId.success) return { success: false, message: "Invitado no encontrado" };

  const fields = getFormFields(formData, GUEST_FIELDS);
  const validated = guestSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  let eventId: string;
  try {
    await connectToDB();
    const found = await findGuestWithAccess(parsedGuestId.data, client.id);
    if (!found?.access.canEdit) return { success: false, message: NOT_ALLOWED, fields };
    eventId = found.event._id.toString();

    if (await emailTaken(found.event, validated.data.email, parsedGuestId.data)) {
      return { success: false, errors: { email: DUPLICATE_EMAIL }, fields };
    }
    found.guest.updateData(validated.data);
    await found.guest.save();
  } catch {
    return { success: false, message: "No se pudieron guardar los cambios", fields };
  }

  revalidatePath(guestsPath(eventId));
  redirect(`${guestsPath(eventId)}?saved=modified`);
}

// prepararQuitarInvitado(idInvitado): what the removal dialog warns about.
export async function prepareGuestRemoval(guestId: string): Promise<GuestRemoval | null> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client || !objectIdSchema.safeParse(guestId).success) return null;
  await connectToDB();

  const found = await findGuestWithAccess(guestId, client.id);
  if (!found?.access.canRemove) return null;
  return {
    received: found.guest.receivedInvitation(),
    notifyVoiding: found.guest.requiresVoidingNotice(),
  };
}

// quitarInvitado(idInvitado): voids the invitation and, if the guest confirmed
// from the event page, emails them the voiding with the platform template.
export async function removeGuest(guestId: string): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client || !objectIdSchema.safeParse(guestId).success) return { success: false, message: NOT_ALLOWED };

  try {
    await connectToDB();
    const found = await findGuestWithAccess(guestId, client.id);
    if (!found?.access.canRemove) return { success: false, message: NOT_ALLOWED };
    const { guest, event } = found;

    const notify = guest.requiresVoidingNotice();
    guest.voidInvitation();
    await guest.save();

    if (notify && guest.email) {
      const template = await MessageTemplate.findOne({ type: CommunicationType.VOIDING }).lean();
      if (template) {
        const subject = fillTemplate(template.subject, event);
        const message = fillTemplate(template.body, event);
        await Communication.create({
          event: event._id,
          template: template._id,
          guests: [guest._id],
          type: CommunicationType.VOIDING,
          subject,
          message,
          sentAt: new Date(),
        });
        await sendEmail({ to: guest.email, subject, text: emailText(guestMessage({ subject, message }, guest)) });
      }
    }

    revalidatePath(guestsPath(event._id.toString()));
    return { success: true, message: "Invitado quitado" };
  } catch {
    return { success: false, message: "No se pudo quitar al invitado" };
  }
}

export interface GuestToAnswer {
  id: string;
  firstname: string;
  lastname: string;
  status: InvitationStatus;
  responseByClient: boolean;
}

// obtenerInvitado(idInvitado), when the response dialog opens: null if the
// client can no longer load a response for this guest.
export async function getGuestToAnswer(guestId: string): Promise<GuestToAnswer | null> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client || !objectIdSchema.safeParse(guestId).success) return null;
  await connectToDB();

  const found = await findGuestWithAccess(guestId, client.id);
  if (!found?.access.canRespond || !found.guest.acceptsClientResponse()) return null;
  const { guest } = found;
  return {
    id: guest._id.toString(),
    firstname: guest.firstname,
    lastname: guest.lastname,
    status: guest.status,
    responseByClient: guest.responseByClient,
  };
}

// verificarCapacidadEvento(idEvento)
async function checkEventCapacity(event: EventDocument) {
  const confirmed = await countConfirmed(event._id);
  return { accepts: event.acceptsConfirmation(confirmed), confirmed };
}

// registrarRespuesta(idInvitado, respuesta): the response is registered as loaded by the client.
export async function registerResponse(guestId: string, response: string): Promise<ResponseActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  const parsedResponse = guestResponseSchema.safeParse(response);
  if (!client || !objectIdSchema.safeParse(guestId).success || !parsedResponse.success) {
    return { success: false, message: NOT_ALLOWED };
  }

  try {
    await connectToDB();
    const found = await findGuestWithAccess(guestId, client.id);
    if (!found?.access.canEdit) return { success: false, message: NOT_ALLOWED };
    const { guest, event } = found;

    const { confirmed } =
      parsedResponse.data === GuestResponse.CONFIRM ? await checkEventCapacity(event) : { confirmed: 0 };
    const check = checkResponse({ event, guest, response: parsedResponse.data, byClient: true, confirmed, now: new Date() });
    if (!check.ok) {
      return {
        success: false,
        message: check.reason,
        ...(check.confirmed !== undefined && { capacityReached: { confirmed: check.confirmed } }),
      };
    }

    guest.registerResponse(parsedResponse.data, true);
    await guest.save();
    revalidatePath(guestsPath(event._id.toString()));
    return { success: true };
  } catch {
    return { success: false, message: "No se pudo registrar la respuesta" };
  }
}
