"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth-guard";
import { endBooking } from "@/lib/booking-cancellation";
import { connectToDB } from "@/lib/database";
import { BookingStatus, UserRole } from "@/lib/enums";
import { getFormFields } from "@/lib/form-fields";
import { createCheckout } from "@/lib/payments/gateway";
import { calculateBookingTotal, type BookingBreakdown } from "@/lib/pricing/booking-pricing";
import { currentBookingStatus, paymentDeadline, withdrawalLimit } from "@/lib/state/booking-state";
import { StateError } from "@/lib/state/state-error";
import { bookingSelectionSchema, fieldErrors, objectIdSchema, ratingSchema, type BookingSelection } from "@/lib/validations";
import {
  Administration,
  AvailabilitySlot,
  Booking,
  BookingItem,
  Event,
  Pack,
  Rating,
  Service,
  Space,
  type AvailabilitySlotDocument,
  type ServiceDocument,
} from "@/models";
import type { ActionResponse } from "./types";

// ReservasController: the client's bookings. Each exported function is one
// message of the sequences.

const UNAUTHORIZED: ActionResponse = { success: false, message: "No autorizado" };
const BOOKING_NOT_FOUND: ActionResponse = { success: false, message: "Reserva no encontrada" };
const SLOT_NOT_AVAILABLE = "El slot ya no está disponible. Seleccioná otro horario.";

type ObjectId = mongoose.Types.ObjectId;

class SlotTakenError extends Error {}

function revalidateBookings(bookingId?: string) {
  revalidatePath("/client/bookings", "layout");
  if (bookingId) revalidatePath(`/client/bookings/${bookingId}`, "layout");
  revalidatePath("/explore", "layout");
  revalidatePath("/admin/spaces", "layout");
}

// The services and packs of the slot's space, chosen by the client. A service
// already inside a chosen pack cannot be added again.
async function chosenComponents(spaceId: ObjectId, { serviceIds, packIds }: BookingSelection) {
  const [services, packs] = await Promise.all([
    Service.find({ space: spaceId }),
    Pack.find({ space: spaceId }).populate<{ components: ServiceDocument[] }>("components"),
  ]);
  const inChosenPacks = new Set(
    packs
      .filter((pack) => packIds.includes(pack._id.toString()))
      .flatMap((pack) => pack.components.map((service) => service._id.toString()))
  );
  if (serviceIds.some((id) => inChosenPacks.has(id))) return null;

  const available = [...services, ...packs];
  const components: typeof available = [];
  for (const id of [...packIds, ...serviceIds]) {
    const component = available.find((item) => item._id.toString() === id);
    if (!component) return null;
    components.push(component);
  }
  return components;
}

// calcularPrecioTotal(idSlot, serviciosIds, packsIds), for the summary of the form.
export async function calculateBookingPrice(selection: BookingSelection): Promise<BookingBreakdown | null> {
  if (!(await requireRole(UserRole.CLIENT))) return null;
  const validated = bookingSelectionSchema.safeParse(selection);
  if (!validated.success) return null;

  await connectToDB();
  const slot = await AvailabilitySlot.findById(validated.data.slotId).lean(); // buscarPorId
  if (!slot) return null;
  const components = await chosenComponents(slot.space, validated.data);
  return components && calculateBookingTotal(slot.basePrice, components);
}

// registrarReserva(idCliente, idSlot, serviciosIds, packsIds). The
// amounts are calculated here, never taken from the screen, and stored as they are.
export async function registerBooking(selection: BookingSelection, payNow: boolean): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return UNAUTHORIZED;
  const validated = bookingSelectionSchema.safeParse(selection);
  if (!validated.success) return { success: false, message: "Revisá los servicios elegidos" };

  let bookingId: string;
  try {
    await connectToDB();
    const slot = await AvailabilitySlot.findById(validated.data.slotId); // buscarPorId
    if (!slot?.isAvailable()) return { success: false, message: SLOT_NOT_AVAILABLE }; // estaDisponible
    const space = await Space.findOne({ _id: slot.space, isActive: true }).select("administration").lean();
    if (!space || !(await Administration.exists({ _id: space.administration, isActive: true }))) {
      return { success: false, message: SLOT_NOT_AVAILABLE };
    }

    const components = await chosenComponents(slot.space, validated.data);
    if (!components) return { success: false, message: "Revisá los servicios elegidos" };
    const breakdown = calculateBookingTotal(slot.basePrice, components);

    // The booking, its items and the slot block are saved together: if another
    // client blocked the slot meanwhile, nothing is saved.
    const session = await mongoose.startSession();
    try {
      bookingId = await session.withTransaction(async () => {
        const now = new Date();
        const [booking] = await Booking.create(
          [
            {
              client: client.id,
              slot: slot._id,
              spacePrice: breakdown.spacePrice,
              totalAmount: breakdown.totalAmount,
              commission: breakdown.commission,
              paymentDueAt: paymentDeadline(now, slot.startsAt),
            },
          ],
          { session }
        );
        await BookingItem.create(
          breakdown.items.map((item) => ({ booking: booking._id, component: item.componentId, price: item.price })),
          { session, ordered: true }
        );
        if (!(await slot.block(session))) throw new SlotTakenError();
        return booking._id.toString();
      });
    } finally {
      await session.endSession();
    }
  } catch (error) {
    if (error instanceof SlotTakenError) return { success: false, message: SLOT_NOT_AVAILABLE };
    return { success: false, message: "No se pudo registrar la reserva" };
  }

  revalidateBookings(bookingId);
  redirect(payNow ? `/client/bookings/${bookingId}/payment` : `/client/bookings?created=${bookingId}`);
}

async function loadOwnBooking(bookingId: string) {
  const client = await requireRole(UserRole.CLIENT);
  if (!client || !objectIdSchema.safeParse(bookingId).success) return null;
  await connectToDB();
  return Booking.findOne({ _id: bookingId, client: client.id }).populate<{ slot: AvailabilitySlotDocument }>("slot");
}

export type PaymentResult = ActionResponse & { expired?: boolean; spaceId?: string };

// confirmarPago(idReserva). A booking past its payment deadline no
// longer accepts the payment, even before the scheduled job cancels it. The
// approved payment is registered by registerApprovedPayment.
export async function confirmPayment(bookingId: string): Promise<PaymentResult> {
  let checkoutUrl;
  try {
    const booking = await loadOwnBooking(bookingId);
    if (!booking) return BOOKING_NOT_FOUND;

    if (!booking.acceptsPayment()) {
      const status = currentBookingStatus(booking, booking.slot);
      const expired = booking.status === BookingStatus.PENDING_PAYMENT && status === BookingStatus.CANCELLED;
      return expired
        ? { success: false, expired: true, spaceId: booking.slot.space.toString() }
        : { success: false, message: "La reserva no está pendiente de pago" };
    }

    checkoutUrl = createCheckout({ bookingId, amount: booking.totalAmount, commission: booking.commission });
  } catch {
    return { success: false, message: "No se pudo procesar el pago" };
  }

  redirect(checkoutUrl);
}

export type CancellationCheck =
  | { kind: "pending"; spaceName: string; startsAt: string; totalAmount: number }
  | { kind: "confirmed"; spaceName: string; startsAt: string; totalAmount: number; confirmedEventName?: string }
  | { kind: "lapsed"; spaceName: string; paidAt: string; deadline: string }
  | { kind: "unavailable" };

// verificarReglasCancelacion(idReserva), which picks the dialog.
export async function checkCancellation(bookingId: string): Promise<CancellationCheck> {
  const booking = await loadOwnBooking(bookingId);
  if (!booking) return { kind: "unavailable" };
  const space = await Space.findById(booking.slot.space).select("name").lean();
  const status = currentBookingStatus(booking, booking.slot);
  const common = {
    spaceName: space?.name ?? "",
    startsAt: booking.slot.startsAt.toISOString(),
    totalAmount: booking.totalAmount,
  };

  if (status === BookingStatus.PENDING_PAYMENT) return { kind: "pending", ...common };
  if (status !== BookingStatus.CONFIRMED || !booking.confirmedAt) return { kind: "unavailable" };
  if (booking.canBeCancelled()) {
    const event = await Event.findOne({ booking: booking._id });
    return { kind: "confirmed", ...common, confirmedEventName: event?.acceptsMailings() ? event.name : undefined };
  }
  return {
    kind: "lapsed",
    spaceName: common.spaceName,
    paidAt: booking.confirmedAt.toISOString(),
    deadline: withdrawalLimit(booking.confirmedAt, booking.slot.startsAt).toISOString(),
  };
}

// cancelarReserva(idReserva). A confirmed booking is cancelled only
// within the withdrawal period; the refund is handled outside the platform.
export async function cancelBooking(bookingId: string): Promise<ActionResponse> {
  try {
    const booking = await loadOwnBooking(bookingId);
    if (!booking) return BOOKING_NOT_FOUND;
    if (currentBookingStatus(booking, booking.slot) !== booking.status) {
      return { success: false, message: "La reserva ya no puede cancelarse" };
    }

    const wasConfirmed = booking.status === BookingStatus.CONFIRMED;
    await endBooking(booking, "cancel", wasConfirmed ? "WITHDRAWN" : "CANCELLED");
  } catch (error) {
    if (error instanceof StateError) return { success: false, message: error.message };
    return { success: false, message: "No se pudo cancelar la reserva" };
  }

  revalidateBookings(bookingId);
  revalidatePath("/client/events", "layout");
  return { success: true, message: "Reserva cancelada" };
}

// registrarCalificacion(idReserva, puntaje, comentario). One rating
// per completed booking; the space keeps its average.
export async function registerRating(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const bookingId = String(formData.get("bookingId") ?? "");
  const fields = getFormFields(formData, ["score", "comment"]);
  const validated = ratingSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    const booking = await loadOwnBooking(bookingId);
    if (!booking) return { ...BOOKING_NOT_FOUND, fields };
    if (!booking.acceptsRating()) {
      return { success: false, message: "Solo se califica una reserva completada", fields };
    }
    if (await Rating.exists({ booking: booking._id })) {
      return { success: false, message: "Ya calificaste esta reserva", fields };
    }

    const spaceId = booking.slot.space;
    await Rating.create({ client: booking.client, space: spaceId, booking: booking._id, ...validated.data });
    const ratings = await Rating.find({ space: spaceId }).select("score").lean();
    const space = await Space.findById(spaceId);
    if (space) {
      space.updateAverage(calculateAverage(ratings.map((rating) => rating.score)), ratings.length);
      await space.save();
    }
  } catch {
    return { success: false, message: "No se pudo registrar la calificación", fields };
  }

  revalidateBookings(bookingId);
  redirect(`/client/bookings/${bookingId}?saved=rated`);
}

// calcularPromedio(calificaciones), rounded to two decimals.
function calculateAverage(scores: number[]) {
  if (scores.length === 0) return 0;
  return Math.round((scores.reduce((total, score) => total + score, 0) / scores.length) * 100) / 100;
}
