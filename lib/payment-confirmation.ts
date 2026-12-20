import type { Types } from "mongoose";
import { reserveSlot } from "@/lib/availability";
import { connectToDB } from "@/lib/database";
import { subscribeNotifiers } from "@/lib/notifications/subscribers";
import type { GatewayPaymentResult } from "@/lib/payments/gateway";
import { bookingState, currentBookingStatus } from "@/lib/state/booking-state";
import { Booking, Payment, type IAvailabilitySlotSchema } from "@/models";

type LoadedSlot = IAvailabilitySlotSchema & { _id: Types.ObjectId };

// The approved payment confirms the booking. Shared by whatever receives the
// gateway's result, so a repeated result finds the booking already confirmed
// and changes nothing. Returns whether the booking was confirmed now.
export async function registerApprovedPayment(bookingId: string, result: GatewayPaymentResult): Promise<boolean> {
  await connectToDB();
  const booking = await Booking.findById(bookingId).populate<{ slot: LoadedSlot }>("slot");
  if (!booking || !bookingState(currentBookingStatus(booking, booking.slot)).acceptsPayment()) return false;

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
  return true;
}
