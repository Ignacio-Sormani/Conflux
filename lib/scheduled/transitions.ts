import { DAY_MS, startOfArgentinaDay } from "@/lib/argentina-time";
import { earliestBookableStart } from "@/lib/availability";
import { endBooking } from "@/lib/booking-cancellation";
import { connectToDB } from "@/lib/database";
import { BookingStatus, EventStatus, SlotStatus } from "@/lib/enums";
import { StateError } from "@/lib/state/state-error";
import { AvailabilitySlot, Booking, Event, type AvailabilitySlotDocument } from "@/models";

export interface TransitionsResult {
  expiredBookings: number;
  completedBookings: number;
  expiredEvents: number;
  finalizedEvents: number;
  expiredSlots: number;
}

// A user may change the same record while the job runs; its state then rejects
// the transition and the record is skipped.
async function applyEach<T>(items: T[], transition: (item: T) => Promise<void>): Promise<number> {
  let applied = 0;
  for (const item of items) {
    try {
      await transition(item);
      applied++;
    } catch (error) {
      if (!(error instanceof StateError)) throw error;
    }
  }
  return applied;
}

// Stores every time-based transition that is already due. Each state rejects
// what already changed, so running it again changes nothing.
export async function runScheduledTransitions(): Promise<TransitionsResult> {
  await connectToDB();
  const now = new Date();

  const unpaidBookings = await Booking.find({
    status: BookingStatus.PENDING_PAYMENT,
    paymentDueAt: { $lte: now },
  }).populate<{ slot: AvailabilitySlotDocument }>("slot");
  const expiredBookings = await applyEach(unpaidBookings, (booking) => endBooking(booking, "expire", "EXPIRED"));

  const endedSlots = await AvailabilitySlot.find({ endsAt: { $lte: now } }).distinct("_id");
  const heldBookings = await Booking.find({
    status: BookingStatus.CONFIRMED,
    slot: { $in: endedSlots },
  }).populate<{ slot: AvailabilitySlotDocument }>("slot");
  const completedBookings = await applyEach(heldBookings, async (booking) => {
    booking.complete();
    await booking.save();
  });

  // Events whose following day already ended.
  const pastEvents = { date: { $lt: new Date(startOfArgentinaDay(now).getTime() - DAY_MS) } };

  const unconfirmedEvents = await Event.find({ ...pastEvents, status: EventStatus.CREATED });
  const expiredEvents = await applyEach(unconfirmedEvents, async (event) => {
    event.unlinkBooking();
    event.expire();
    await event.save();
  });

  const confirmedEvents = await Event.find({ ...pastEvents, status: EventStatus.CONFIRMED });
  const finalizedEvents = await applyEach(confirmedEvents, async (event) => {
    event.finalize();
    await event.save();
  });

  // Available slots that entered their last 24 hours.
  const dueSlots = await AvailabilitySlot.find({
    status: SlotStatus.AVAILABLE,
    startsAt: { $lte: earliestBookableStart() },
  });
  let expiredSlots = 0;
  for (const slot of dueSlots) {
    if (await slot.expire()) expiredSlots++;
  }

  return { expiredBookings, completedBookings, expiredEvents, finalizedEvents, expiredSlots };
}
