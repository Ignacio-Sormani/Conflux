import type { Types } from "mongoose";
import { requireRole } from "@/lib/auth-guard";
import { earliestBookableStart, isSlotAvailable } from "@/lib/availability";
import { connectToDB } from "@/lib/database";
import { BookingStatus, UserRole } from "@/lib/enums";
import { findCurrentSubscription, planIncludes } from "@/lib/plan-access";
import { applyCharge, buildBreakdown, type BookingBreakdown } from "@/lib/pricing/booking-pricing";
import { buildServiceTree } from "@/lib/pricing/service-component";
import { bookingState, currentBookingStatus, withdrawalLimit } from "@/lib/state/booking-state";
import {
  Administration,
  AvailabilitySlot,
  Booking,
  BookingItem,
  Event,
  Image,
  Pack,
  Payment,
  Rating,
  Service,
  ServiceComponent,
  Space,
  User,
  type IAvailabilitySlotSchema,
  type IBookingSchema,
} from "@/models";

// ReservasController: the reads of the client's bookings (cu2). Every amount is
// the one stored at booking time, never recalculated.

type LeanBooking = IBookingSchema & { _id: Types.ObjectId };
type LeanSlot = IAvailabilitySlotSchema & { _id: Types.ObjectId };

export interface BookingListItem {
  id: string;
  status: BookingStatus;
  spaceName: string;
  createdAt: string;
  startsAt: string;
  totalAmount: number;
  canPay: boolean;
  canCancel: boolean;
  canRate: boolean;
  canLinkEvent: boolean;
}

export interface BookingSlot {
  startsAt: string;
  endsAt: string;
}

// The space of a booking as its summary card shows it: the first image and the address.
export interface BookingSpace {
  id: string;
  name: string;
  street: string;
  number: string;
  city: string;
  cover?: { id: string; name: string; url: string; order: number };
}

export async function bookingSpace(space: { _id: Types.ObjectId; name: string; street: string; number: string; city: string }): Promise<BookingSpace> {
  const cover = await Image.findOne({ space: space._id }).select("url").sort({ order: 1 }).lean();
  return {
    id: space._id.toString(),
    name: space.name,
    street: space.street,
    number: space.number,
    city: space.city,
    cover: cover ? { id: cover._id.toString(), name: space.name, url: cover.url, order: 0 } : undefined,
  };
}

export interface BookingDetail {
  id: string;
  status: BookingStatus;
  space: BookingSpace;
  slot: BookingSlot;
  // The services and packs as they were booked, with the final price they had.
  items: { id: string; name: string; price: number }[];
  breakdown: BookingBreakdown;
  paymentDueAt: string;
  payment?: { method: string; reference: string; date: string };
  withdrawalDeadline?: string;
  canWithdraw: boolean;
  canPay: boolean;
  canCancel: boolean;
  canRate: boolean;
  canLinkEvent: boolean;
}

export interface BookingFormData {
  space: BookingSpace;
  slot: BookingSlot & { id: string; finalPrice: number };
  isAvailable: boolean;
  services: { id: string; name: string; description?: string; finalPrice: number }[];
  packs: { id: string; name: string; discount: number; finalPrice: number; componentIds: string[]; componentNames: string[] }[];
}

async function ownBooking(bookingId: string) {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return null;
  await connectToDB();
  const booking = await Booking.findOne({ _id: bookingId, client: client.id }).lean<LeanBooking>();
  return booking ? { client, booking } : null;
}

// A confirmed booking can be linked to an event with a plan that includes events,
// while its slot starts more than 24 hours later and it has no event yet.
async function linkableBookings(clientId: string, bookings: { id: Types.ObjectId; startsAt: Date; status: BookingStatus }[]) {
  const subscription = await findCurrentSubscription(clientId);
  if (!planIncludes(subscription, "events")) return new Set<string>();
  const linked = await Event.find({ booking: { $in: bookings.map(({ id }) => id) } }).select("booking").lean();
  const linkedIds = new Set(linked.map((event) => event.booking?.toString()));
  return new Set(
    bookings
      .filter(
        ({ id, startsAt, status }) =>
          status === BookingStatus.CONFIRMED && startsAt > earliestBookableStart() && !linkedIds.has(id.toString())
      )
      .map(({ id }) => id.toString())
  );
}

async function buildListItems(clientId: string, bookings: LeanBooking[]): Promise<BookingListItem[]> {
  const slots = await AvailabilitySlot.find({ _id: { $in: bookings.map((booking) => booking.slot) } }).lean<LeanSlot[]>();
  const spaces = await Space.find({ _id: { $in: slots.map((slot) => slot.space) } }).select("name").lean();
  const rated = await Rating.find({ booking: { $in: bookings.map((booking) => booking._id) } }).select("booking").lean();
  const ratedIds = new Set(rated.map((rating) => rating.booking.toString()));

  const rows = bookings.flatMap((booking) => {
    const slot = slots.find((item) => item._id.equals(booking.slot));
    const space = slot && spaces.find((item) => item._id.equals(slot.space));
    if (!slot || !space) return [];
    return [{ booking, slot, space, status: currentBookingStatus(booking, slot) }];
  });
  const linkable = await linkableBookings(
    clientId,
    rows.map(({ booking, slot, status }) => ({ id: booking._id, startsAt: slot.startsAt, status }))
  );

  return rows.map(({ booking, slot, space, status }) => {
    const id = booking._id.toString();
    const state = bookingState(status);
    return {
      id,
      status,
      spaceName: space.name,
      createdAt: booking.createdAt.toISOString(),
      startsAt: slot.startsAt.toISOString(),
      totalAmount: booking.totalAmount,
      canPay: state.acceptsPayment(),
      canCancel: status === BookingStatus.PENDING_PAYMENT || status === BookingStatus.CONFIRMED,
      canRate: state.acceptsRating() && !ratedIds.has(id),
      canLinkEvent: linkable.has(id),
    };
  });
}

// CU-002-001: obtenerReservasCliente(idCliente).
export async function getClientBookings(): Promise<BookingListItem[]> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return [];
  await connectToDB();
  const bookings = await Booking.find({ client: client.id }).sort({ createdAt: -1 }).lean<LeanBooking[]>();
  return buildListItems(client.id, bookings);
}

// CU-002-001, 3.A-B: filtrarReservas(idCliente, estado). The status is the current
// one, so an unpaid booking past its deadline is listed as cancelled.
export async function filterClientBookings(status: BookingStatus): Promise<BookingListItem[]> {
  const bookings = await getClientBookings();
  return bookings.filter((booking) => booking.status === status);
}

// CU-002-002: prepararFormularioReserva(idSlot, idEspacio), with aplicarCargo on its prices.
export async function getBookingForm(slotId: string, spaceId: string): Promise<BookingFormData | null> {
  if (!(await requireRole(UserRole.CLIENT))) return null;
  await connectToDB();

  const slot = await AvailabilitySlot.findOne({ _id: slotId, space: spaceId }).lean<LeanSlot>();
  if (!slot) return null;
  const space = await Space.findOne({ _id: spaceId, isActive: true }).lean();
  if (!space || !(await Administration.exists({ _id: space.administration, isActive: true }))) return null;

  const [services, packs] = await Promise.all([
    Service.find({ space: spaceId }).collation({ locale: "es" }).sort({ name: 1 }).lean(),
    Pack.find({ space: spaceId }).collation({ locale: "es" }).sort({ name: 1 }).lean(),
  ]);
  const tree = buildServiceTree(
    services.map((service) => ({ id: service._id.toString(), name: service.name, price: service.price })),
    packs.map((pack) => ({
      id: pack._id.toString(),
      name: pack.name,
      discount: pack.discount,
      componentIds: pack.components.map((id) => id.toString()),
    }))
  );
  const finalPrice = (id: string) => applyCharge(tree.get(id)?.calculatePrice() ?? 0);

  return {
    space: await bookingSpace(space),
    slot: {
      id: slot._id.toString(),
      startsAt: slot.startsAt.toISOString(),
      endsAt: slot.endsAt.toISOString(),
      finalPrice: applyCharge(slot.basePrice),
    },
    isAvailable: isSlotAvailable(slot),
    services: services.map((service) => ({
      id: service._id.toString(),
      name: service.name,
      description: service.description,
      finalPrice: finalPrice(service._id.toString()),
    })),
    packs: packs.map((pack) => {
      const componentIds = pack.components.map((id) => id.toString());
      return {
        id: pack._id.toString(),
        name: pack.name,
        discount: pack.discount,
        finalPrice: finalPrice(pack._id.toString()),
        componentIds,
        componentNames: services.filter((service) => componentIds.includes(service._id.toString())).map(({ name }) => name),
      };
    }),
  };
}

async function buildDetail(clientId: string, booking: LeanBooking): Promise<BookingDetail | null> {
  const slot = await AvailabilitySlot.findById(booking.slot).lean<LeanSlot>();
  if (!slot) return null;
  const space = await Space.findById(slot.space).select("name street number city").lean();
  if (!space) return null;
  const items = await BookingItem.find({ booking: booking._id }).lean();
  const components = await ServiceComponent.find({ _id: { $in: items.map((item) => item.component) } })
    .select("name")
    .setOptions({ withDeleted: true })
    .lean();
  const payment = await Payment.findOne({ booking: booking._id }).lean();
  const rated = await Rating.exists({ booking: booking._id });

  const status = currentBookingStatus(booking, slot);
  const state = bookingState(status);
  const deadline = booking.confirmedAt && withdrawalLimit(booking.confirmedAt, slot.startsAt);
  const linkable = await linkableBookings(clientId, [{ id: booking._id, startsAt: slot.startsAt, status }]);

  return {
    id: booking._id.toString(),
    status,
    space: await bookingSpace(space),
    slot: { startsAt: slot.startsAt.toISOString(), endsAt: slot.endsAt.toISOString() },
    items: items.map((item) => ({
      id: item._id.toString(),
      name: components.find((component) => component._id.equals(item.component))?.name ?? "",
      price: item.price,
    })),
    // armarDesglose(montoTotal, comision, precioEspacio): from the stored amounts.
    breakdown: buildBreakdown(booking.totalAmount, booking.commission, booking.spacePrice),
    paymentDueAt: booking.paymentDueAt.toISOString(),
    payment: payment
      ? { method: payment.paymentMethod, reference: payment.reference, date: payment.date.toISOString() }
      : undefined,
    withdrawalDeadline: deadline ? deadline.toISOString() : undefined,
    canWithdraw: status === BookingStatus.CONFIRMED && Boolean(deadline && new Date() <= deadline),
    canPay: state.acceptsPayment(),
    canCancel: status === BookingStatus.PENDING_PAYMENT || status === BookingStatus.CONFIRMED,
    canRate: state.acceptsRating() && !rated,
    canLinkEvent: linkable.has(booking._id.toString()),
  };
}

// CU-002-003: obtenerResumenReserva(idReserva), for the payment.
export async function getBookingSummary(bookingId: string): Promise<BookingDetail | null> {
  const own = await ownBooking(bookingId);
  return own && buildDetail(own.client.id, own.booking);
}

export type BookingConfirmation = BookingDetail & {
  payment: NonNullable<BookingDetail["payment"]>;
  withdrawalDeadline: string;
  clientEmail: string;
};

// The end of the payment: a paid booking, with the email the proof of payment went to.
export async function getBookingConfirmation(bookingId: string): Promise<BookingConfirmation | null> {
  const own = await ownBooking(bookingId);
  if (!own) return null;
  const [detail, client] = await Promise.all([
    buildDetail(own.client.id, own.booking),
    User.findById(own.client.id).select("email").lean(),
  ]);
  if (!detail?.payment || !detail.withdrawalDeadline || !client) return null;
  return { ...detail, payment: detail.payment, withdrawalDeadline: detail.withdrawalDeadline, clientEmail: client.email };
}

// CU-002-005: obtenerDetalleReserva(idReserva).
export async function getBookingDetail(bookingId: string): Promise<BookingDetail | null> {
  const own = await ownBooking(bookingId);
  return own && buildDetail(own.client.id, own.booking);
}
