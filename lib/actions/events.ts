"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionResponse } from "@/lib/actions/types";
import { DAY_MS } from "@/lib/argentina-time";
import { requireRole } from "@/lib/auth-guard";
import { findLinkableBooking, isEditable, isScheduleFixed, spacePlace } from "@/lib/data/events";
import { connectToDB } from "@/lib/database";
import { InvitationStatus, UserRole } from "@/lib/enums";
import { cancelConfirmedEvent } from "@/lib/event-cancellation";
import { getFormFields } from "@/lib/form-fields";
import { activeEventLimit, countActiveEvents, findCurrentSubscription, planIncludes } from "@/lib/plan-access";
import { PLANS } from "@/lib/plans";
import { StateError } from "@/lib/state/state-error";
import { isDuplicateKeyError } from "@/lib/mongo-errors";
import { eventDetailsSchema, eventSchema, fieldErrors, linkedEventSchema, objectIdSchema } from "@/lib/validations";
import { AvailabilitySlot, Booking, Event, Guest, Space } from "@/models";

export type EventActionResponse = ActionResponse & {
  activeEventLimit?: { count: number; planName: string };
};

const EVENT_FIELDS = ["name", "description", "date", "time", "maxCapacity", "place", "pageText"] as const;

const NO_PLAN = "Tu plan no incluye la gestión de eventos";
const DATE_TOO_SOON = "La fecha tiene que ser con más de 24 horas de anticipación";

function isMoreThanADayAhead(date: Date) {
  return date.getTime() - Date.now() > DAY_MS;
}

export async function createEvent(prevState: unknown, formData: FormData): Promise<EventActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return { success: false, message: "No autorizado" };

  const fields = getFormFields(formData, EVENT_FIELDS);
  const validated = eventSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }
  if (!isMoreThanADayAhead(validated.data.date)) {
    return { success: false, errors: { date: DATE_TOO_SOON }, fields };
  }

  try {
    await connectToDB();
    const subscription = await findCurrentSubscription(client.id);
    if (!subscription || !planIncludes(subscription, "events")) return { success: false, message: NO_PLAN, fields };

    const activeEvents = await countActiveEvents(client.id);
    if (activeEvents >= activeEventLimit(subscription)) {
      return {
        success: false,
        activeEventLimit: { count: activeEvents, planName: PLANS[subscription.plan].name },
        fields,
      };
    }

    await Event.create({ ...validated.data, client: client.id });
  } catch {
    return { success: false, message: "No se pudo crear el evento", fields };
  }

  revalidatePath("/client/events");
  redirect("/client/events?saved=created");
}

type EventTransition = "confirm" | "cancel" | "finalize";

const TRANSITION_RESULTS: Record<EventTransition, { done: string; failed: string }> = {
  confirm: { done: "Evento confirmado", failed: "No se pudo confirmar el evento" },
  cancel: { done: "Evento cancelado", failed: "No se pudo cancelar el evento" },
  finalize: { done: "Evento finalizado", failed: "No se pudo finalizar el evento" },
};

// The event state decides whether the transition is valid; cancelling a
// confirmed event also emails its confirmed guests.
async function changeEventStatus(eventId: string, transition: EventTransition): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client || !objectIdSchema.safeParse(eventId).success) return { success: false, message: "No autorizado" };

  try {
    await connectToDB();
    const event = await Event.findOne({ _id: eventId, client: client.id });
    if (!event) return { success: false, message: "Evento no encontrado" };
    if (!planIncludes(await findCurrentSubscription(client.id), "events")) return { success: false, message: NO_PLAN };

    if (transition === "cancel") event.booking = undefined;

    if (transition === "cancel" && event.acceptsMailings()) {
      await cancelConfirmedEvent(event);
    } else {
      event[transition]();
      await event.save();
    }
  } catch (error) {
    if (error instanceof StateError) return { success: false, message: error.message };
    return { success: false, message: TRANSITION_RESULTS[transition].failed };
  }

  revalidatePath("/client/events", "layout");
  return { success: true, message: TRANSITION_RESULTS[transition].done };
}

export async function confirmEvent(eventId: string): Promise<ActionResponse> {
  return changeEventStatus(eventId, "confirm");
}

export async function cancelEvent(eventId: string): Promise<ActionResponse> {
  return changeEventStatus(eventId, "cancel");
}

export async function finalizeEvent(eventId: string): Promise<ActionResponse> {
  return changeEventStatus(eventId, "finalize");
}

export async function modifyEvent(prevState: unknown, formData: FormData): Promise<EventActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return { success: false, message: "No autorizado" };

  const parsedId = objectIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) return { success: false, message: "Evento no encontrado" };

  const fields = getFormFields(formData, EVENT_FIELDS);

  try {
    await connectToDB();
    const event = await Event.findOne({ _id: parsedId.data, client: client.id });
    if (!event) return { success: false, message: "Evento no encontrado", fields };
    if (!planIncludes(await findCurrentSubscription(client.id), "events")) {
      return { success: false, message: NO_PLAN, fields };
    }
    if (!isEditable(event)) return { success: false, message: "El evento ya no se puede modificar", fields };

    const validated = isScheduleFixed(event) ? eventDetailsSchema.safeParse(fields) : eventSchema.safeParse(fields);
    if (!validated.success) {
      return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
    }
    const data = validated.data;

    const newDate = "date" in data ? (data.date as Date) : undefined;
    if (newDate && newDate.getTime() !== event.date.getTime() && !isMoreThanADayAhead(newDate)) {
      return { success: false, errors: { date: DATE_TOO_SOON }, fields };
    }

    const confirmedGuests = await Guest.countDocuments({
      event: event._id,
      status: { $in: [InvitationStatus.CONFIRMED, InvitationStatus.CHECKED_IN] },
    });
    if (data.maxCapacity < confirmedGuests) {
      return {
        success: false,
        errors: { maxCapacity: `La capacidad máxima no puede ser menor que los ${confirmedGuests} invitados confirmados` },
        fields,
      };
    }

    if (event.booking) {
      const booking = await Booking.findById(event.booking).lean();
      const slot = booking && (await AvailabilitySlot.findById(booking.slot).lean());
      const space = slot && (await Space.findById(slot.space).lean());
      if (space && data.maxCapacity > space.capacity) {
        return {
          success: false,
          errors: { maxCapacity: `La capacidad máxima no puede superar la capacidad del espacio (${space.capacity})` },
          fields,
        };
      }
    }

    event.set(data);
    await event.save();
  } catch {
    return { success: false, message: "No se pudieron guardar los cambios", fields };
  }

  revalidatePath("/client/events");
  redirect("/client/events?saved=modified");
}

const BOOKING_NOT_LINKABLE = "La reserva ya no se puede vincular a un evento";

function linkedPath(bookingId: string) {
  revalidatePath("/client/bookings", "layout");
  revalidatePath("/client/events", "layout");
  return `/client/bookings/${bookingId}`;
}

// vincularReserva(idEvento, idReserva): the event takes the date and time of the
// slot and the space as its place; the space capacity is its maximum.
export async function linkBooking(eventId: string, bookingId: string): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client || !objectIdSchema.safeParse(eventId).success || !objectIdSchema.safeParse(bookingId).success) {
    return { success: false, message: "No autorizado" };
  }

  try {
    await connectToDB();
    const event = await Event.findOne({ _id: eventId, client: client.id });
    if (!event?.acceptsLinking() || event.booking) {
      return { success: false, message: "El evento ya no se puede vincular a una reserva" };
    }
    const linkable = await findLinkableBooking(client.id, bookingId);
    if (!linkable) return { success: false, message: BOOKING_NOT_LINKABLE };
    const { booking, slot, space } = linkable;

    event.booking = booking._id;
    event.place = spacePlace(space);
    event.date = slot.startsAt;
    event.maxCapacity = Math.min(event.maxCapacity, space.capacity);
    await event.save();
  } catch (error) {
    if (isDuplicateKeyError(error)) return { success: false, message: BOOKING_NOT_LINKABLE };
    return { success: false, message: "No se pudo vincular el evento" };
  }

  redirect(`${linkedPath(bookingId)}?saved=linked`);
}

// crearEventoYVincular(idCliente, datosEvento, idReserva)
export async function createEventAndLink(prevState: unknown, formData: FormData): Promise<EventActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return { success: false, message: "No autorizado" };

  const bookingId = objectIdSchema.safeParse(formData.get("bookingId"));
  if (!bookingId.success) return { success: false, message: BOOKING_NOT_LINKABLE };

  const fields = getFormFields(formData, ["name", "description"]);
  const validated = linkedEventSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    await connectToDB();
    const subscription = await findCurrentSubscription(client.id);
    if (!subscription || !planIncludes(subscription, "events")) return { success: false, message: NO_PLAN, fields };

    const activeEvents = await countActiveEvents(client.id);
    if (activeEvents >= activeEventLimit(subscription)) {
      return {
        success: false,
        activeEventLimit: { count: activeEvents, planName: PLANS[subscription.plan].name },
        fields,
      };
    }

    const linkable = await findLinkableBooking(client.id, bookingId.data);
    if (!linkable) return { success: false, message: BOOKING_NOT_LINKABLE, fields };
    const { booking, slot, space } = linkable;

    await Event.create({
      ...validated.data,
      client: client.id,
      date: slot.startsAt,
      maxCapacity: space.capacity,
      booking: booking._id,
      place: spacePlace(space),
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) return { success: false, message: BOOKING_NOT_LINKABLE, fields };
    return { success: false, message: "No se pudo crear el evento", fields };
  }

  redirect(`${linkedPath(bookingId.data)}?saved=event-linked`);
}
