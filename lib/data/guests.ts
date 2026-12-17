import type { Types } from "mongoose";
import { requireRole } from "@/lib/auth-guard";
import { isEditable } from "@/lib/data/events";
import { connectToDB } from "@/lib/database";
import { InvitationStatus, UserRole } from "@/lib/enums";
import { findCurrentSubscription, planIncludes } from "@/lib/plan-access";
import { accentInsensitive } from "@/lib/text-search";
import {
  Event,
  Guest,
  type EventDocument,
  type GuestDocument,
  type IGuestSchema,
  type ISubscriptionSchema,
} from "@/models";

// EventosController: the reads of the guest list of an event (cu3).

type LeanGuest = IGuestSchema & { _id: Types.ObjectId };

export type GuestFilter = "CONFIRMED" | "PENDING" | "DECLINED" | "NOT_SENT";

// Checked-in guests also count as confirmed.
const FILTER_STATUSES: Record<GuestFilter, InvitationStatus[]> = {
  CONFIRMED: [InvitationStatus.CONFIRMED, InvitationStatus.CHECKED_IN],
  PENDING: [InvitationStatus.PENDING],
  DECLINED: [InvitationStatus.DECLINED],
  NOT_SENT: [InvitationStatus.NOT_SENT],
};

export interface GuestListItem {
  id: string;
  firstname: string;
  lastname: string;
  email?: string;
  description?: string;
  status: InvitationStatus;
  responseByClient: boolean;
  lastSentAt?: string;
  canRegisterResponse: boolean;
}

export interface GuestTotals {
  confirmed: number;
  pending: number;
  declined: number;
  notSent: number;
}

export interface GuestListAccess {
  canEdit: boolean;
  canAdd: boolean;
  canRemove: boolean;
  canRespond: boolean;
  canSendInvitations: boolean;
  canSendCommunication: boolean;
  // Created: the mailings and responses open when the event is confirmed.
  // Closed: check-in opened and the list no longer changes.
  notice?: "CREATED" | "CLOSED";
}

export interface GuestList {
  eventName: string;
  maxCapacity: number;
  totals: GuestTotals;
  // Every guest of the event that was not removed, filtered or not.
  total: number;
  guests: GuestListItem[];
  access: GuestListAccess;
}

export interface GuestFormData {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  description: string;
}

// Without a current plan, or with the event cancelled or finalized, the list is read only.
export function guestListAccess(event: EventDocument, subscription: ISubscriptionSchema | null, now: Date): GuestListAccess {
  const canManage = planIncludes(subscription, "events") && isEditable(event);
  const published = event.acceptsMailings();
  const closed = event.acceptsCheckIn(now);
  return {
    canEdit: canManage,
    canAdd: canManage && !closed,
    canRemove: canManage && !closed,
    canRespond: canManage && published && !closed,
    canSendInvitations: canManage && published && !closed,
    canSendCommunication: canManage && published,
    notice: !isEditable(event) ? undefined : closed ? "CLOSED" : published ? undefined : "CREATED",
  };
}

function findClientEvent(eventId: string, clientId: string) {
  return Event.findOne({ _id: eventId, client: clientId });
}

// contarConfirmadosPorEvento: confirmed and checked-in guests take a place.
export function countConfirmed(eventId: Types.ObjectId) {
  return Guest.countDocuments({ event: eventId, status: { $in: FILTER_STATUSES.CONFIRMED } });
}

// contarPorEstados: removed guests are not counted.
export async function countByStatus(eventId: Types.ObjectId): Promise<GuestTotals> {
  const count = (status: InvitationStatus) => Guest.countDocuments({ event: eventId, status });
  const [confirmed, pending, declined, notSent] = await Promise.all([
    countConfirmed(eventId),
    count(InvitationStatus.PENDING),
    count(InvitationStatus.DECLINED),
    count(InvitationStatus.NOT_SENT),
  ]);
  return { confirmed, pending, declined, notSent };
}

function findGuests(eventId: Types.ObjectId, filter?: GuestFilter, text?: string) {
  const pattern = text && { $regex: accentInsensitive(text), $options: "i" };
  return Guest.find({
    event: eventId,
    status: filter ? { $in: FILTER_STATUSES[filter] } : { $ne: InvitationStatus.VOIDED },
    ...(pattern && { $or: [{ firstname: pattern }, { lastname: pattern }, { description: pattern }] }),
  })
    .collation({ locale: "es" })
    .sort({ firstname: 1, lastname: 1 });
}

function toListItem(guest: GuestDocument, access: GuestListAccess): GuestListItem {
  return {
    id: guest._id.toString(),
    firstname: guest.firstname,
    lastname: guest.lastname,
    email: guest.email,
    description: guest.description,
    status: guest.status,
    responseByClient: guest.responseByClient,
    lastSentAt: guest.lastSentAt?.toISOString(),
    canRegisterResponse: access.canRespond && guest.acceptsClientResponse(),
  };
}

// obtenerListaInvitados, and filtrarInvitados when a status or a text is given.
export async function getGuestList(eventId: string, filter?: GuestFilter, text?: string): Promise<GuestList | null> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return null;
  await connectToDB();

  const event = await findClientEvent(eventId, client.id);
  if (!event) return null;
  const [guests, totals, total, subscription] = await Promise.all([
    findGuests(event._id, filter, text),
    countByStatus(event._id),
    Guest.countDocuments({ event: event._id, status: { $ne: InvitationStatus.VOIDED } }),
    findCurrentSubscription(client.id),
  ]);
  const access = guestListAccess(event, subscription, new Date());

  return {
    eventName: event.name,
    maxCapacity: event.maxCapacity,
    totals,
    total,
    guests: guests.map((guest) => toListItem(guest, access)),
    access,
  };
}

// obtenerInvitado: a guest of an event of the client, while its data can still change.
export async function getGuest(eventId: string, guestId: string): Promise<GuestFormData | null> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return null;
  await connectToDB();

  const event = await findClientEvent(eventId, client.id);
  if (!event) return null;
  if (!guestListAccess(event, await findCurrentSubscription(client.id), new Date()).canEdit) return null;
  const guest = await Guest.findOne({
    _id: guestId,
    event: event._id,
    status: { $ne: InvitationStatus.VOIDED },
  }).lean<LeanGuest>();
  if (!guest) return null;

  return {
    id: guest._id.toString(),
    firstname: guest.firstname,
    lastname: guest.lastname,
    email: guest.email ?? "",
    phone: guest.phone ?? "",
    description: guest.description ?? "",
  };
}

export async function canAddGuests(eventId: string): Promise<boolean> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return false;
  await connectToDB();
  const event = await findClientEvent(eventId, client.id);
  if (!event) return false;
  return guestListAccess(event, await findCurrentSubscription(client.id), new Date()).canAdd;
}
