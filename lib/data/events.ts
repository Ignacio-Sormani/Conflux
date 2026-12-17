import type { Types } from "mongoose";
import { startOfArgentinaDay } from "@/lib/argentina-time";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { argentinaDayKey, formatTime } from "@/lib/date-format";
import { earliestBookableStart } from "@/lib/availability";
import { countByStatus, type GuestTotals } from "@/lib/data/guests";
import { BookingStatus, EventStatus, InvitationStatus, UserRole } from "@/lib/enums";
import { findCurrentSubscription, planIncludes } from "@/lib/plan-access";
import { PLANS } from "@/lib/plans";
import { currentBookingStatus } from "@/lib/state/booking-state";
import { AvailabilitySlot, Booking, Event, Guest, Space, type IEventSchema, type ISpaceSchema } from "@/models";

type LeanEvent = IEventSchema & { _id: Types.ObjectId };

// What the client can do with the event now, in Mis Eventos and in its summary.
export interface EventActions {
  canEdit: boolean;
  canConfirm: boolean;
  canCancel: boolean;
  canFinalize: boolean;
}

export interface EventListItem extends EventActions {
  id: string;
  status: EventStatus;
  name: string;
  date: string;
  place?: string;
  maxCapacity: number;
}

function eventActions(event: Pick<IEventSchema, "status" | "date">, canManage: boolean): EventActions {
  return {
    canEdit: canManage && isEditable(event),
    canConfirm: canManage && event.status === EventStatus.CREATED,
    canCancel: canManage && isEditable(event),
    canFinalize:
      canManage && event.status === EventStatus.CONFIRMED && startOfArgentinaDay(event.date).getTime() <= Date.now(),
  };
}

export interface ClientEvents {
  events: EventListItem[];
  // Without a current plan the client only sees their events.
  canManage: boolean;
}

export interface EventFormData {
  id: string;
  name: string;
  description: string;
  date: string;
  time: string;
  maxCapacity: string;
  place: string;
  pageText: string;
  // A linked booking or a confirmed event fixes the date, time and place.
  scheduleFixed: boolean;
}

// Cancelled and finalized events are history.
export function isEditable(event: Pick<IEventSchema, "status">) {
  return event.status === EventStatus.CREATED || event.status === EventStatus.CONFIRMED;
}

export function isScheduleFixed(event: Pick<IEventSchema, "status" | "booking">) {
  return Boolean(event.booking) || event.status === EventStatus.CONFIRMED;
}

async function clientCanManageEvents(clientId: string) {
  return planIncludes(await findCurrentSubscription(clientId), "events");
}

export async function getClientEvents(): Promise<ClientEvents> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return { events: [], canManage: false };
  await connectToDB();

  const [events, canManage] = await Promise.all([
    Event.find({ client: client.id }).sort({ createdAt: -1 }).lean<LeanEvent[]>(),
    clientCanManageEvents(client.id),
  ]);

  return {
    canManage,
    events: events.map((event) => ({
      id: event._id.toString(),
      status: event.status,
      name: event.name,
      date: event.date.toISOString(),
      place: event.place,
      maxCapacity: event.maxCapacity,
      ...eventActions(event, canManage),
    })),
  };
}

export async function canCreateEvents(): Promise<boolean> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return false;
  await connectToDB();
  return clientCanManageEvents(client.id);
}

export interface EventHeader {
  id: string;
  name: string;
  date: string;
  status: EventStatus;
  place?: string;
  // The name of the client's current plan, if any.
  planName?: string;
  // The check-in tab is only offered with the Professional plan.
  showCheckIn: boolean;
}

// The heading and tabs of every screen inside an event.
export async function getEventHeader(eventId: string): Promise<EventHeader | null> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return null;
  await connectToDB();

  const event = await Event.findOne({ _id: eventId, client: client.id }).lean<LeanEvent>();
  if (!event) return null;
  const subscription = await findCurrentSubscription(client.id);

  return {
    id: event._id.toString(),
    name: event.name,
    date: event.date.toISOString(),
    status: event.status,
    place: event.place,
    planName: subscription ? PLANS[subscription.plan].name : undefined,
    showCheckIn: planIncludes(subscription, "checkIn"),
  };
}

// Null when the event is not the client's or can no longer be edited.
export async function getEventForm(eventId: string): Promise<EventFormData | null> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return null;
  await connectToDB();

  const event = await Event.findOne({ _id: eventId, client: client.id }).lean<LeanEvent>();
  if (!event || !isEditable(event) || !(await clientCanManageEvents(client.id))) return null;

  const date = event.date.toISOString();
  return {
    id: event._id.toString(),
    name: event.name,
    description: event.description ?? "",
    date: argentinaDayKey(date),
    time: formatTime(date),
    maxCapacity: String(event.maxCapacity),
    place: event.place ?? "",
    pageText: event.pageText ?? "",
    scheduleFixed: isScheduleFixed(event),
  };
}

// The place of an event linked to a booking: the space with its address.
export function spacePlace(space: Pick<ISpaceSchema, "name" | "street" | "number" | "city">) {
  return `${space.name}, ${space.street} ${space.number}, ${space.city}`;
}

// A confirmed booking of the client, with no event linked, whose slot starts in
// more than 24 hours; null if it cannot be linked.
export async function findLinkableBooking(clientId: string, bookingId: string) {
  if (!planIncludes(await findCurrentSubscription(clientId), "events")) return null;

  const booking = await Booking.findOne({ _id: bookingId, client: clientId }).lean(); // buscarPorId
  if (!booking) return null;
  const slot = await AvailabilitySlot.findById(booking.slot).lean(); // buscarPorId
  if (!slot || currentBookingStatus(booking, slot) !== BookingStatus.CONFIRMED) return null;
  if (slot.startsAt <= earliestBookableStart()) return null;
  if (await Event.exists({ booking: booking._id })) return null;
  const space = await Space.findById(slot.space).lean(); // buscarPorId
  if (!space) return null;

  return { booking, slot, space };
}

export interface LinkableEvent {
  id: string;
  name: string;
  date: string;
}

export interface LinkingData {
  bookingId: string;
  spaceName: string;
  startsAt: string;
  endsAt: string;
  spaceCapacity: number;
  events: LinkableEvent[];
}

// obtenerDatosVinculacion(idReserva, idCliente): null if the booking cannot be linked.
export async function getLinkingData(bookingId: string): Promise<LinkingData | null> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return null;
  await connectToDB();

  const linkable = await findLinkableBooking(client.id, bookingId);
  if (!linkable) return null;
  const { booking, slot, space } = linkable;

  // buscarVinculablesPorCliente
  const events = await Event.find({ client: client.id, status: EventStatus.CREATED, booking: { $exists: false } })
    .sort({ date: 1 })
    .lean<LeanEvent[]>();

  return {
    bookingId: booking._id.toString(),
    spaceName: space.name,
    startsAt: slot.startsAt.toISOString(),
    endsAt: slot.endsAt.toISOString(),
    spaceCapacity: space.capacity,
    events: events.map((event) => ({ id: event._id.toString(), name: event.name, date: event.date.toISOString() })),
  };
}

export interface EventSummary extends EventActions {
  id: string;
  name: string;
  status: EventStatus;
  date: string;
  place?: string;
  maxCapacity: number;
  description?: string;
  pageText?: string;
  linkedBooking?: { id: string; spaceName: string };
  confirmed: number;
  pending: number;
}

// The summary tab of an event; it stays readable after the plan ends.
export async function getEventSummary(eventId: string): Promise<EventSummary | null> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return null;
  await connectToDB();

  const event = await Event.findOne({ _id: eventId, client: client.id }).lean<LeanEvent>();
  if (!event) return null;

  const [canManage, totals, booking] = await Promise.all([
    clientCanManageEvents(client.id),
    countByStatus(event._id),
    event.booking ? Booking.findById(event.booking).lean() : null,
  ]);
  const slot = booking && (await AvailabilitySlot.findById(booking.slot).lean());
  const space = slot && (await Space.findById(slot.space).select("name").lean());

  return {
    id: event._id.toString(),
    name: event.name,
    status: event.status,
    date: event.date.toISOString(),
    place: event.place,
    maxCapacity: event.maxCapacity,
    description: event.description,
    pageText: event.pageText,
    linkedBooking: booking && space ? { id: booking._id.toString(), spaceName: space.name } : undefined,
    confirmed: totals.confirmed,
    pending: totals.pending,
    ...eventActions(event, canManage),
  };
}

export interface OutreachStatus extends GuestTotals {
  invited: number;
  // Only with the Professional plan.
  checkedIn?: number;
  maxCapacity: number;
  availablePlaces: number;
}

// obtenerEstadoConvocatoria(idEvento): removed guests are not counted.
export async function getOutreachStatus(eventId: string): Promise<OutreachStatus | null> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return null;
  await connectToDB();

  const event = await Event.findOne({ _id: eventId, client: client.id }); // buscarPorId
  if (!event) return null;
  const [subscription, totals, checkedIn] = await Promise.all([
    findCurrentSubscription(client.id), // buscarVigentePorCliente
    countByStatus(event._id), // contarPorEstados
    Guest.countDocuments({ event: event._id, status: InvitationStatus.CHECKED_IN }),
  ]);

  return {
    ...totals,
    invited: totals.confirmed + totals.pending + totals.declined + totals.notSent,
    checkedIn: planIncludes(subscription, "checkIn") ? checkedIn : undefined,
    maxCapacity: event.maxCapacity,
    availablePlaces: event.availablePlaces(totals.confirmed), // calcularLugaresDisponibles
  };
}
