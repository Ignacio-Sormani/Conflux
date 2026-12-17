import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { EventStatus, InvitationStatus, UserRole } from "@/lib/enums";
import { invitationCodeSchema, objectIdSchema } from "@/lib/validations";
import { Event, Guest } from "@/models";

// identificarPorCodigo(idEvento, codigo): a removed guest's code is no longer valid.
export async function identifyByCode(eventId: string, code: string) {
  const parsedId = objectIdSchema.safeParse(eventId);
  const parsedCode = invitationCodeSchema.safeParse(code);
  if (!parsedId.success || !parsedCode.success) return null;

  const event = await Event.findById(parsedId.data);
  if (!event || event.status === EventStatus.CREATED) return null;
  const guest = await Guest.findOne({
    event: event._id,
    code: parsedCode.data,
    status: { $ne: InvitationStatus.VOIDED },
  }); // buscarPorCodigo
  return guest ? { event, guest } : null;
}

export type EventPage =
  | { kind: "invalid" }
  // The client who owns the event sees the page as a guest would, without answering.
  | { kind: "preview"; eventName: string; date: string; place: string; pageText?: string }
  | { kind: "closed"; eventName: string; status: EventStatus.CANCELLED | EventStatus.FINALIZED }
  | {
      kind: "open";
      eventName: string;
      date: string;
      place: string;
      pageText?: string;
      firstname: string;
      status: InvitationStatus;
      // False once check-in opens: the guest list is closed.
      acceptsResponses: boolean;
    };

async function ownerPreview(eventId: string): Promise<EventPage | null> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client || !objectIdSchema.safeParse(eventId).success) return null;
  await connectToDB();
  const event = await Event.findOne({ _id: eventId, client: client.id, status: EventStatus.CONFIRMED });
  if (!event) return null;
  return {
    kind: "preview",
    eventName: event.name,
    date: event.date.toISOString(),
    place: event.place ?? "",
    pageText: event.pageText,
  };
}

// The public page of a confirmed event, opened with the guest's personal link.
// Without a valid code it shows nothing of the event.
export async function getEventPage(eventId: string, code: string | undefined): Promise<EventPage> {
  if (!code) return (await ownerPreview(eventId)) ?? { kind: "invalid" };
  await connectToDB();

  const identified = await identifyByCode(eventId, code);
  if (!identified) return { kind: "invalid" };
  const { event, guest } = identified;

  if (event.status === EventStatus.CANCELLED || event.status === EventStatus.FINALIZED) {
    return { kind: "closed", eventName: event.name, status: event.status };
  }
  return {
    kind: "open",
    eventName: event.name,
    date: event.date.toISOString(),
    place: event.place ?? "",
    pageText: event.pageText,
    firstname: guest.firstname,
    status: guest.status,
    acceptsResponses: !event.acceptsCheckIn(new Date()) && guest.status !== InvitationStatus.CHECKED_IN,
  };
}
