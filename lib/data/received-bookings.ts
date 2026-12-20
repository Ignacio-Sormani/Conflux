import Big from "big.js";
import type { Types } from "mongoose";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { BookingStatus, UserRole } from "@/lib/enums";
import { currentBookingStatus } from "@/lib/state/booking-state";
import {
  AvailabilitySlot,
  Booking,
  BookingItem,
  Payment,
  ServiceComponent,
  Space,
  User,
  type IAvailabilitySlotSchema,
  type IBookingSchema,
} from "@/models";
import { bookingSpace, type BookingSlot, type BookingSpace } from "@/lib/data/bookings";

// The bookings of the spaces of the administration, read by its administrators.
// Every amount is the one stored at booking time.

type LeanBooking = IBookingSchema & { _id: Types.ObjectId };
type LeanSlot = IAvailabilitySlotSchema & { _id: Types.ObjectId };

export interface ReceivedBookingFilters {
  clientName?: string;
  space?: string;
  status?: BookingStatus;
}

export interface ReceivedBookingListItem {
  id: string;
  status: BookingStatus;
  clientName: string;
  spaceName: string;
  startsAt: string;
  received: number;
}

export interface ReceivedBookingDetail {
  id: string;
  status: BookingStatus;
  space: BookingSpace;
  slot: BookingSlot;
  client: { name: string; email: string; phone?: string };
  items: { id: string; name: string; price: number }[];
  totalAmount: number;
  commission: number;
  received: number;
  payment?: { method: string; reference: string };
}

// The administration receives the booking price; the commission goes to the platform.
function receivedAmount(booking: LeanBooking) {
  return new Big(booking.totalAmount).minus(booking.commission).toNumber();
}

function fullName(user: { firstname: string; lastname: string }) {
  return `${user.firstname} ${user.lastname}`;
}

async function administrationSpaces() {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return null;
  await connectToDB();
  return Space.find({ administration: admin.administration })
    .select("name street number city")
    .collation({ locale: "es" })
    .sort({ name: 1 })
    .lean();
}

// The spaces of the administration, for the space filter.
export async function getReceivedBookingSpaces(): Promise<{ id: string; name: string }[]> {
  const spaces = await administrationSpaces();
  return (spaces ?? []).map((space) => ({ id: space._id.toString(), name: space.name }));
}

// The list, with the latest slot first. The status is the current one, so an unpaid
// booking past its deadline is listed as cancelled.
export async function getReceivedBookings(filters: ReceivedBookingFilters = {}): Promise<ReceivedBookingListItem[]> {
  const spaces = await administrationSpaces();
  if (!spaces) return [];

  const slots = await AvailabilitySlot.find({ space: { $in: spaces.map((space) => space._id) } }).lean<LeanSlot[]>();
  const bookings = await Booking.find({ slot: { $in: slots.map((slot) => slot._id) } }).lean<LeanBooking[]>();
  const clients = await User.find({ _id: { $in: bookings.map((booking) => booking.client) } })
    .select("firstname lastname")
    .setOptions({ withDeleted: true })
    .lean();

  const search = filters.clientName?.toLocaleLowerCase("es");
  return bookings
    .flatMap((booking) => {
      const slot = slots.find((item) => item._id.equals(booking.slot));
      const space = slot && spaces.find((item) => item._id.equals(slot.space));
      const client = clients.find((item) => item._id.equals(booking.client));
      if (!slot || !space || !client) return [];
      return [
        {
          id: booking._id.toString(),
          status: currentBookingStatus(booking, slot),
          clientName: fullName(client),
          spaceId: space._id.toString(),
          spaceName: space.name,
          startsAt: slot.startsAt,
          received: receivedAmount(booking),
        },
      ];
    })
    .filter(
      (row) =>
        (!filters.status || row.status === filters.status) &&
        (!filters.space || row.spaceId === filters.space) &&
        (!search || row.clientName.toLocaleLowerCase("es").includes(search))
    )
    .sort((first, second) => second.startsAt.getTime() - first.startsAt.getTime())
    .map((row) => ({
      id: row.id,
      status: row.status,
      clientName: row.clientName,
      spaceName: row.spaceName,
      startsAt: row.startsAt.toISOString(),
      received: row.received,
    }));
}

export async function getReceivedBookingDetail(bookingId: string): Promise<ReceivedBookingDetail | null> {
  const spaces = await administrationSpaces();
  if (!spaces) return null;

  const booking = await Booking.findById(bookingId).lean<LeanBooking>();
  if (!booking) return null;
  const slot = await AvailabilitySlot.findById(booking.slot).lean<LeanSlot>();
  const space = slot && spaces.find((item) => item._id.equals(slot.space));
  if (!slot || !space) return null;

  const [client, items, payment] = await Promise.all([
    User.findById(booking.client).select("firstname lastname email phone").setOptions({ withDeleted: true }).lean(),
    BookingItem.find({ booking: booking._id }).lean(),
    Payment.findOne({ booking: booking._id }).lean(),
  ]);
  if (!client) return null;
  const components = await ServiceComponent.find({ _id: { $in: items.map((item) => item.component) } })
    .select("name")
    .setOptions({ withDeleted: true })
    .lean();

  return {
    id: booking._id.toString(),
    status: currentBookingStatus(booking, slot),
    space: await bookingSpace(space),
    slot: { startsAt: slot.startsAt.toISOString(), endsAt: slot.endsAt.toISOString() },
    client: { name: fullName(client), email: client.email, phone: client.phone },
    items: items.map((item) => ({
      id: item._id.toString(),
      name: components.find((component) => component._id.equals(item.component))?.name ?? "",
      price: item.price,
    })),
    totalAmount: booking.totalAmount,
    commission: booking.commission,
    received: receivedAmount(booking),
    payment: payment ? { method: payment.paymentMethod, reference: payment.reference } : undefined,
  };
}
