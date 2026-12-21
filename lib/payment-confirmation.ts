import { connectToDB } from "@/lib/database";
import { subscribeNotifiers } from "@/lib/notifications/subscribers";
import type { GatewayPaymentResult } from "@/lib/payments/gateway";
import { Booking, Payment, type AvailabilitySlotDocument } from "@/models";

// The approved payment confirms the booking. Shared by whatever receives the
// gateway's result, so a repeated result finds the booking already confirmed
// and changes nothing. Returns whether the booking was confirmed now.
export async function registerApprovedPayment(bookingId: string, result: GatewayPaymentResult): Promise<boolean> {
  await connectToDB();
  const booking = await Booking.findById(bookingId).populate<{ slot: AvailabilitySlotDocument }>("slot");
  if (!booking || !booking.acceptsPayment()) return false;

  await Payment.create({
    booking: booking._id,
    amount: booking.totalAmount,
    paymentMethod: result.paymentMethod,
    reference: result.reference,
    date: new Date(),
  });
  booking.confirm();
  await booking.save();
  await booking.slot.reserve();

  booking.depopulate("slot");
  subscribeNotifiers(booking);
  await booking.notifySubscribers("PAID");
  return true;
}
