import Big from "big.js";
import type { Types } from "mongoose";
import { startOfArgentinaMonth } from "@/lib/argentina-time";
import { requireRole } from "@/lib/auth-guard";
import { currentSlotStatus } from "@/lib/availability";
import { connectToDB } from "@/lib/database";
import { BookingStatus, SlotStatus, UserRole } from "@/lib/enums";
import { currentBookingStatus } from "@/lib/state/booking-state";
import {
  Administration,
  AvailabilitySlot,
  Booking,
  Image,
  Payment,
  Space,
  User,
  type IAvailabilitySlotSchema,
  type IBookingSchema,
} from "@/models";

// The home pages of the administration and of the Super Admin: a summary of
// the current state, with no history, charts or exports.

type LeanSlot = IAvailabilitySlotSchema & { _id: Types.ObjectId };
type LeanBooking = IBookingSchema & { _id: Types.ObjectId };

export interface HomeBooking {
  id: string;
  clientName: string;
  spaceName: string;
  startsAt: string;
  endsAt: string;
  // What the administration receives: the booking price, without the commission.
  received: number;
}

export interface HomeSpace {
  id: string;
  name: string;
  isActive: boolean;
  // Active, and of an active administration: only then has a public page.
  isPublished: boolean;
  ratingAverage: number;
  ratingCount: number;
  cover?: { url: string };
}

export interface CalendarSpace {
  id: string;
  name: string;
  slots: { id: string; startsAt: string; isReserved: boolean }[];
}

export interface AdministrationHome {
  administrationName: string;
  firstname: string;
  // The booking of the last payment, the one of the last "new booking" notification.
  newBooking?: HomeBooking;
  upcoming: HomeBooking[];
  upcomingReceived: number;
  reservedSlots: number;
  totalSlots: number;
  spaces: HomeSpace[];
  calendar: CalendarSpace[];
}

export async function getAdministrationHome(): Promise<AdministrationHome | null> {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return null;

  await connectToDB();
  const [administration, user, spaces] = await Promise.all([
    Administration.findById(admin.administration).select("name isActive").lean(),
    User.findById(admin.id).select("firstname").lean(),
    Space.find({ administration: admin.administration }).collation({ locale: "es" }).sort({ name: 1 }).lean(),
  ]);
  if (!administration) return null;

  const spaceIds = spaces.map((space) => space._id);
  const now = new Date();
  const [slots, images] = await Promise.all([
    AvailabilitySlot.find({ space: { $in: spaceIds }, startsAt: { $gte: startOfArgentinaMonth(now) } })
      .sort({ startsAt: 1 })
      .lean<LeanSlot[]>(),
    Image.find({ space: { $in: spaceIds } }).sort({ order: 1 }).lean(),
  ]);
  const bookings = await Booking.find({ slot: { $in: slots.map((slot) => slot._id) } }).lean<LeanBooking[]>();
  const clients = await User.find({ _id: { $in: bookings.map((booking) => booking.client) } })
    .select("firstname lastname")
    .lean();

  const upcomingBookings = bookings
    .flatMap((booking) => {
      const slot = slots.find((item) => item._id.equals(booking.slot));
      if (!slot || slot.startsAt < now || currentBookingStatus(booking, slot) !== BookingStatus.CONFIRMED) return [];
      return [{ booking, slot }];
    })
    .sort((first, second) => first.slot.startsAt.getTime() - second.slot.startsAt.getTime());

  const toHomeBooking = ({ booking, slot }: { booking: LeanBooking; slot: LeanSlot }): HomeBooking => {
    const client = clients.find((item) => item._id.equals(booking.client));
    return {
      id: booking._id.toString(),
      clientName: client ? `${client.firstname} ${client.lastname}` : "",
      spaceName: spaces.find((space) => space._id.equals(slot.space))?.name ?? "",
      startsAt: slot.startsAt.toISOString(),
      endsAt: slot.endsAt.toISOString(),
      received: new Big(booking.totalAmount).minus(booking.commission).toNumber(),
    };
  };

  const lastPaid = upcomingBookings.reduce<(typeof upcomingBookings)[number] | undefined>(
    (latest, item) =>
      !latest || (item.booking.confirmedAt ?? 0) > (latest.booking.confirmedAt ?? 0) ? item : latest,
    undefined
  );
  const upcoming = upcomingBookings.map(toHomeBooking);
  // An available slot within its last 24 hours can no longer be booked.
  const futureSlots = slots.filter((slot) => slot.startsAt >= now && currentSlotStatus(slot) !== SlotStatus.EXPIRED);

  return {
    administrationName: administration.name,
    firstname: user?.firstname ?? "",
    newBooking: lastPaid && toHomeBooking(lastPaid),
    upcoming,
    upcomingReceived: upcoming.reduce((sum, booking) => sum.plus(booking.received), new Big(0)).toNumber(),
    reservedSlots: futureSlots.filter((slot) => slot.status === SlotStatus.RESERVED).length,
    totalSlots: futureSlots.length,
    spaces: spaces.map((space) => {
      const cover = images.find((image) => image.space.equals(space._id));
      return {
        id: space._id.toString(),
        name: space.name,
        isActive: space.isActive,
        isPublished: space.isActive && administration.isActive,
        ratingAverage: space.ratingAverage,
        ratingCount: space.ratingCount,
        cover: cover && { url: cover.url },
      };
    }),
    calendar: spaces.map((space) => ({
      id: space._id.toString(),
      name: space.name,
      slots: slots
        .filter((slot) => slot.space.equals(space._id) && currentSlotStatus(slot) !== SlotStatus.EXPIRED)
        .map((slot) => ({
          id: slot._id.toString(),
          startsAt: slot.startsAt.toISOString(),
          isReserved: slot.status === SlotStatus.RESERVED,
        })),
    })),
  };
}

export interface Metric {
  month: number;
  total: number;
}

export interface PlatformMetrics {
  firstname: string;
  bookings: Metric;
  commissions: Metric;
  plans: Metric;
  users: { total: number; clients: number; admins: number };
}

// Paid bookings that were not cancelled: a cancelled confirmed booking is refunded in full.
const PAID_STATUSES = [BookingStatus.CONFIRMED, BookingStatus.COMPLETED];

function sum(values: number[]): number {
  return values.reduce((total, value) => total.plus(value), new Big(0)).toNumber();
}

export async function getPlatformMetrics(): Promise<PlatformMetrics | null> {
  const superadmin = await requireRole(UserRole.SUPERADMIN);
  if (!superadmin) return null;

  await connectToDB();
  const monthStart = startOfArgentinaMonth(new Date());
  const [user, bookings, planPayments, clients, admins] = await Promise.all([
    User.findById(superadmin.id).select("firstname").lean(),
    Booking.find({ status: { $in: PAID_STATUSES } }).select("commission confirmedAt").lean(),
    Payment.find({ subscription: { $exists: true } }).select("amount date").lean(),
    User.countDocuments({ role: UserRole.CLIENT }),
    User.countDocuments({ role: UserRole.ADMIN }),
  ]);

  const bookingsThisMonth = bookings.filter((booking) => booking.confirmedAt && booking.confirmedAt >= monthStart);
  const plansThisMonth = planPayments.filter((payment) => payment.date >= monthStart);

  return {
    firstname: user?.firstname ?? "",
    bookings: { month: bookingsThisMonth.length, total: bookings.length },
    commissions: {
      month: sum(bookingsThisMonth.map((booking) => booking.commission)),
      total: sum(bookings.map((booking) => booking.commission)),
    },
    plans: {
      month: sum(plansThisMonth.map((payment) => payment.amount)),
      total: sum(planPayments.map((payment) => payment.amount)),
    },
    users: { total: clients + admins, clients, admins },
  };
}
