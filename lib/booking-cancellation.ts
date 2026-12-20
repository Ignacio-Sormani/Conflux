import type { Types } from "mongoose";
import { releaseSlot } from "@/lib/availability";
import { resolveLinkedEvent } from "@/lib/event-cancellation";
import type { BookingChange } from "@/lib/notifications/changes";
import { subscribeNotifiers } from "@/lib/notifications/subscribers";
import type { BookingDocument } from "@/models";

type BookingWithSlot = Omit<BookingDocument, "slot"> & { slot: { _id: Types.ObjectId } };

// Cancels the booking, releases its slot and resolves its linked event before
// notifying the change. Shared by the client, the Super Admin and the scheduled job.
export async function endBooking(
  booking: BookingWithSlot,
  transition: "cancel" | "cancelOutOfTerm" | "expire",
  change: BookingChange
): Promise<void> {
  booking[transition]();
  await booking.save();
  await releaseSlot(booking.slot._id.toString());
  await resolveLinkedEvent(booking._id);

  booking.depopulate("slot");
  subscribeNotifiers(booking);
  await booking.notifySubscribers(change);
}
