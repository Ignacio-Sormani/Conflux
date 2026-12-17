"use server";

import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth-guard";
import { earliestBookableStart, releaseSlot, reserveSlot } from "@/lib/availability";
import { connectToDB } from "@/lib/database";
import { BookingStatus, SlotStatus, UserRole } from "@/lib/enums";
import { cancelConfirmedEvent } from "@/lib/event-cancellation";
import { getFormFields } from "@/lib/form-fields";
import { subscribeNotifiers } from "@/lib/notifications/subscribers";
import { calculateBookingTotal, type BookingBreakdown } from "@/lib/pricing/booking-pricing";
import { buildServiceTree, type ServiceComponent as PricedComponent } from "@/lib/pricing/service-component";
import { bookingState, currentBookingStatus, paymentDeadline, withdrawalLimit } from "@/lib/state/booking-state";
import { StateError } from "@/lib/state/state-error";
import { bookingSelectionSchema, fieldErrors, objectIdSchema, ratingSchema, type BookingSelection } from "@/lib/validations";
import {
  Administration,
  AvailabilitySlot,
  Booking,
  BookingItem,
  Event,
  Pack,
  Payment,
  Rating,
  Service,
  Space,
  type IAvailabilitySlotSchema,
} from "@/models";
import type { ActionResponse } from "./types";

// ReservasController: the client's bookings (cu2). Each exported function is one
// message of the sequences.

const UNAUTHORIZED: ActionResponse = { success: false, message: "No autorizado" };
const BOOKING_NOT_FOUND: ActionResponse = { success: false, message: "Reserva no encontrada" };
const SLOT_NOT_AVAILABLE = "El slot ya no está disponible. Seleccioná otro horario.";

type ObjectId = mongoose.Types.ObjectId;
type LoadedSlot = IAvailabilitySlotSchema & { _id: ObjectId };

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
  const [services, packs] = await Promise.all([Service.find({ space: spaceId }).lean(), Pack.find({ space: spaceId }).lean()]);
  const tree = buildServiceTree(
    services.map((service) => ({ id: service._id.toString(), name: service.name, price: service.price })),
    packs.map((pack) => ({
      id: pack._id.toString(),
      name: pack.name,
      discount: pack.discount,
      componentIds: pack.components.map((id) => id.toString()),
    }))
  );
  const inChosenPacks = new Set(
    packs.filter((pack) => packIds.includes(pack._id.toString())).flatMap((pack) => pack.components.map(String))
  );
  if (serviceIds.some((id) => inChosenPacks.has(id))) return null;

  const components: PricedComponent[] = [];
  for (const id of [...packIds, ...serviceIds]) {
    const component = tree.get(id);
    if (!component) return null;
    components.push(component);
  }
  return components;
}

// CU-002-007: calcularPrecioTotal(idSlot, serviciosIds, packsIds), for the summary of the form.
export async function calculateBookingPrice(selection: BookingSelection): Promise<BookingBreakdown | null> {
  if (!(await requireRole(UserRole.CLIENT))) return null;
  const validated = bookingSelectionSchema.safeParse(selection);
  if (!validated.success) return null;

  await connectToDB();
  const slot = await AvailabilitySlot.findById(validated.data.slotId).lean();
  if (!slot) return null;
  const components = await chosenComponents(slot.space, validated.data);
  return components && calculateBookingTotal(slot.basePrice, components);
}

// CU-002-002: registrarReserva(idCliente, idSlot, serviciosIds, packsIds). The
// amounts are calculated here, never taken from the screen, and stored as they are.
export async function registerBooking(selection: BookingSelection, payNow: boolean): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return UNAUTHORIZED;
  const validated = bookingSelectionSchema.safeParse(selection);
  if (!validated.success) return { success: false, message: "Revisá los servicios elegidos" };

  let bookingId: string;
  try {
    await connectToDB();
    const slot = await AvailabilitySlot.findById(validated.data.slotId).lean<LoadedSlot>();
    if (!slot) return { success: false, message: SLOT_NOT_AVAILABLE };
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
        const blocked = await AvailabilitySlot.findOneAndUpdate(
          { _id: slot._id, status: SlotStatus.AVAILABLE, startsAt: { $gt: earliestBookableStart() } },
          { status: SlotStatus.BLOCKED },
          { session }
        );
        if (!blocked) throw new SlotTakenError();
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
  return Booking.findOne({ _id: bookingId, client: client.id }).populate<{ slot: LoadedSlot }>("slot");
}

export type PaymentResult = ActionResponse & { expired?: boolean; spaceId?: string };

// CU-002-003: confirmarPago(idReserva). A booking past its payment deadline no
// longer accepts the payment, even before the scheduled job cancels it.
export async function confirmPayment(bookingId: string): Promise<PaymentResult> {
  let booking;
  try {
    booking = await loadOwnBooking(bookingId);
    if (!booking) return BOOKING_NOT_FOUND;

    const status = currentBookingStatus(booking, booking.slot);
    if (!bookingState(status).acceptsPayment()) {
      const expired = booking.status === BookingStatus.PENDING_PAYMENT && status === BookingStatus.CANCELLED;
      return expired
        ? { success: false, expired: true, spaceId: booking.slot.space.toString() }
        : { success: false, message: "La reserva no está pendiente de pago" };
    }

    //! Send the client to the Mercado Pago checkout with the total and the commission, split with the administration's linked account; this mock approves the payment at once
    const result = { paymentMethod: "Mercado Pago", reference: `MP-${randomUUID().slice(0, 8).toUpperCase()}` };

    await Payment.create({
      booking: booking._id,
      amount: booking.totalAmount,
      paymentMethod: result.paymentMethod,
      reference: result.reference,
      date: new Date(),
    });
    booking.confirm();
    await booking.save();
    await reserveSlot(booking.slot._id.toString());

    booking.depopulate("slot");
    subscribeNotifiers(booking);
    await booking.notifySubscribers("PAID");
  } catch {
    return { success: false, message: "No se pudo procesar el pago" };
  }

  revalidateBookings(bookingId);
  redirect(`/client/bookings/${bookingId}?saved=paid`);
}

export type CancellationCheck =
  | { kind: "pending"; spaceName: string; startsAt: string; totalAmount: number }
  | { kind: "confirmed"; spaceName: string; startsAt: string; totalAmount: number; confirmedEventName?: string }
  | { kind: "lapsed"; spaceName: string; paidAt: string; deadline: string }
  | { kind: "unavailable" };

// CU-002-004: verificarReglasCancelacion(idReserva), which picks the dialog.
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

// CU-002-004: cancelarReserva(idReserva). A confirmed booking is cancelled only
// within the withdrawal period; the refund is handled outside the platform.
export async function cancelBooking(bookingId: string): Promise<ActionResponse> {
  try {
    const booking = await loadOwnBooking(bookingId);
    if (!booking) return BOOKING_NOT_FOUND;
    if (currentBookingStatus(booking, booking.slot) !== booking.status) {
      return { success: false, message: "La reserva ya no puede cancelarse" };
    }

    const wasConfirmed = booking.status === BookingStatus.CONFIRMED;
    booking.cancel();
    await booking.save();
    await releaseSlot(booking.slot._id.toString());

    const event = await Event.findOne({ booking: booking._id });
    if (event?.acceptsLinking()) {
      event.booking = undefined;
      await event.save();
    } else if (event?.acceptsMailings()) {
      await cancelConfirmedEvent(event);
    }

    booking.depopulate("slot");
    subscribeNotifiers(booking);
    await booking.notifySubscribers(wasConfirmed ? "WITHDRAWN" : "CANCELLED");
  } catch (error) {
    if (error instanceof StateError) return { success: false, message: error.message };
    return { success: false, message: "No se pudo cancelar la reserva" };
  }

  revalidateBookings(bookingId);
  revalidatePath("/client/events", "layout");
  return { success: true, message: "Reserva cancelada" };
}

// CU-002-006: registrarCalificacion(idReserva, puntaje, comentario). One rating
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
    if (!bookingState(currentBookingStatus(booking, booking.slot)).acceptsRating()) {
      return { success: false, message: "Solo se califica una reserva completada", fields };
    }
    if (await Rating.exists({ booking: booking._id })) {
      return { success: false, message: "Ya calificaste esta reserva", fields };
    }

    const spaceId = booking.slot.space;
    await Rating.create({ client: booking.client, space: spaceId, booking: booking._id, ...validated.data });
    const ratings = await Rating.find({ space: spaceId }).select("score").lean();
    await Space.updateOne(
      { _id: spaceId },
      { ratingAverage: calculateAverage(ratings.map((rating) => rating.score)), ratingCount: ratings.length }
    );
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
