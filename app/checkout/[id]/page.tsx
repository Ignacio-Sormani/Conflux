import { notFound, redirect } from "next/navigation";
import { SimulatedCheckoutView } from "@/components/payments/simulated-checkout-view";
import { getBookingSummary } from "@/lib/data/bookings";
import { objectIdSchema } from "@/lib/validations";

// The gateway's own page, outside the app shell: the client chooses the payment
// method there.
export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const booking = await getBookingSummary(id);
  if (!booking) notFound();
  if (!booking.canPay) redirect(`/client/bookings/${id}`);

  return (
    <SimulatedCheckoutView
      bookingId={booking.id}
      spaceName={booking.space.name}
      startsAt={booking.slot.startsAt}
      amount={booking.breakdown.totalAmount}
    />
  );
}
