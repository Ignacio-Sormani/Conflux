import { notFound, redirect } from "next/navigation";
import { BookingPaymentView } from "@/components/bookings/booking-payment-view";
import { getBookingSummary } from "@/lib/data/bookings";
import { objectIdSchema } from "@/lib/validations";

// CU-002-003: the client chose "Pagar" on a booking pending payment.
export default async function BookingPaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const booking = await getBookingSummary(id);
  if (!booking) notFound();
  if (!booking.canPay) redirect(`/client/bookings/${id}`);

  return <BookingPaymentView booking={booking} />;
}
