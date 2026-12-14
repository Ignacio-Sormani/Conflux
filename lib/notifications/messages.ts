import type { Types } from "mongoose";
import { formatLongDate } from "@/lib/date-format";
import { CHANGE_TYPE, type Change } from "@/lib/notifications/changes";
import { NotificationType } from "@/lib/enums";
import { Booking } from "@/models/booking";
import { Guest } from "@/models/guest";
import { SupportQuery } from "@/models/support-query";

interface ChangeMessage {
  title: string;
  message: string;
}

async function describeBookingChange(change: Change, bookingId: Types.ObjectId) {
  const booking = await Booking.findById(bookingId)
    .populate({ path: "slot", select: "startsAt", populate: { path: "space", select: "name" } })
    .lean<{ slot: { startsAt: Date; space: { name: string } } }>();
  if (!booking) throw new Error(`Booking ${bookingId} not found`);

  const space = booking.slot.space.name;
  const date = formatLongDate(booking.slot.startsAt.toISOString());

  switch (change) {
    case "PAID":
      return { title: "Reserva confirmada", message: `Se pagó la reserva de ${space} para el ${date}.` };
    case "CANCELLED":
      return {
        title: "Reserva cancelada",
        message: `El cliente canceló la reserva de ${space} para el ${date} antes de pagarla.`,
      };
    case "WITHDRAWN":
      return {
        title: "Reserva cancelada por arrepentimiento",
        message: `El cliente se arrepintió de la reserva confirmada de ${space} para el ${date}. Corresponde el reintegro total.`,
      };
    case "CANCELLED_OUT_OF_TERM":
      return {
        title: "Reserva cancelada",
        message: `El equipo de Conflux canceló la reserva de ${space} para el ${date}, de acuerdo con la administración.`,
      };
    default:
      return {
        title: "Reserva vencida",
        message: `Tu reserva de ${space} para el ${date} se canceló porque no se pagó a tiempo.`,
      };
  }
}

async function describeSupportQueryChange(change: Change, queryId: Types.ObjectId) {
  const query = await SupportQuery.findById(queryId).select("number").lean();
  if (!query) throw new Error(`Support query ${queryId} not found`);

  switch (change) {
    case "ESCALATED":
      return { title: "Consulta derivada", message: `La consulta #${query.number} necesita atención del equipo.` };
    case "CLOSED_BY_CLIENT":
      return { title: "Consulta cerrada", message: `El cliente cerró la consulta #${query.number}.` };
    case "TEAM_REPLIED":
      return { title: "Nueva respuesta", message: `El equipo respondió tu consulta #${query.number}.` };
    default:
      return { title: "Consulta resuelta", message: `El equipo resolvió tu consulta #${query.number}.` };
  }
}

async function describeGuestChange(change: Change, guestId: Types.ObjectId) {
  const guest = await Guest.findById(guestId)
    .populate("event", "name")
    .lean<{ firstname: string; lastname: string; event: { name: string } }>();
  if (!guest) throw new Error(`Guest ${guestId} not found`);

  const answer = change === "GUEST_CONFIRMED" ? "confirmó" : "declinó";
  return {
    title: "Respuesta de un invitado",
    message: `${guest.firstname} ${guest.lastname} ${answer} su asistencia a ${guest.event.name}.`,
  };
}

// The same text is the notification in the platform and the email.
export function describeChange(change: Change, entityId: Types.ObjectId): Promise<ChangeMessage> {
  switch (CHANGE_TYPE[change]) {
    case NotificationType.BOOKING:
      return describeBookingChange(change, entityId);
    case NotificationType.SUPPORT_QUERY:
      return describeSupportQueryChange(change, entityId);
    case NotificationType.GUEST:
      return describeGuestChange(change, entityId);
  }
}
