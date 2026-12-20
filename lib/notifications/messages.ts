import type { Types } from "mongoose";
import { formatArs } from "@/lib/currency";
import { formatLongDate } from "@/lib/date-format";
import { CHANGE_TYPE, type Change } from "@/lib/notifications/changes";
import { NotificationType, UserRole } from "@/lib/enums";
import { withdrawalLimit } from "@/lib/state/booking-state";
import { Booking } from "@/models/booking";
import { Payment } from "@/models/payment";
import { Guest } from "@/models/guest";
import { SupportQuery } from "@/models/support-query";

interface ChangeMessage {
  title: string;
  message: string;
}

// The client's confirmation is the proof of a distance purchase, so it carries
// the proof of payment and the withdrawal deadline.
async function describePaidBookingForClient(
  booking: { _id: Types.ObjectId; totalAmount: number; confirmedAt?: Date; slot: { startsAt: Date } },
  space: string,
  date: string
) {
  const payment = await Payment.findOne({ booking: booking._id }).lean();
  if (!payment || !booking.confirmedAt) throw new Error(`Booking ${booking._id} has no payment`);

  const deadline = formatLongDate(withdrawalLimit(booking.confirmedAt, booking.slot.startsAt).toISOString());
  return {
    title: "Reserva confirmada",
    message: [
      `Tu reserva de ${space} para el ${date} quedó confirmada.`,
      "",
      `Comprobante de pago: ${payment.reference}`,
      `Medio de pago: ${payment.paymentMethod}`,
      `Total pagado: ${formatArs(payment.amount)}`,
      "",
      `Podés arrepentirte sin costo hasta el ${deadline}, con el reintegro total, desde Mis Reservas o con el botón de arrepentimiento del pie de la página.`,
    ].join("\n"),
  };
}

async function describeBookingChange(change: Change, bookingId: Types.ObjectId, recipientRole?: UserRole) {
  const booking = await Booking.findById(bookingId)
    .populate({ path: "slot", select: "startsAt", populate: { path: "space", select: "name" } })
    .lean<{
      _id: Types.ObjectId;
      totalAmount: number;
      confirmedAt?: Date;
      slot: { startsAt: Date; space: { name: string } };
    }>();
  if (!booking) throw new Error(`Booking ${bookingId} not found`);

  const space = booking.slot.space.name;
  const date = formatLongDate(booking.slot.startsAt.toISOString());

  switch (change) {
    case "PAID":
      if (recipientRole === UserRole.CLIENT) return describePaidBookingForClient(booking, space, date);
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
export function describeChange(change: Change, entityId: Types.ObjectId, recipientRole?: UserRole): Promise<ChangeMessage> {
  switch (CHANGE_TYPE[change]) {
    case NotificationType.BOOKING:
      return describeBookingChange(change, entityId, recipientRole);
    case NotificationType.SUPPORT_QUERY:
      return describeSupportQueryChange(change, entityId);
    case NotificationType.GUEST:
      return describeGuestChange(change, entityId);
  }
}
