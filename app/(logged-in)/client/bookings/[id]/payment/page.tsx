import { notFound, redirect } from "next/navigation";
import { BookingPaymentView } from "@/components/bookings/booking-payment-view";
import { getBookingSummary } from "@/lib/data/bookings";
import { objectIdSchema } from "@/lib/validations";

// CU-002-003: the client chose "Pagar" on a booking pending payment, or came back
// from the gateway with the payment rejected.
export default async function BookingPaymentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ payment?: string }>;
}) {
  const [{ id }, { payment }] = await Promise.all([params, searchParams]);
  if (!objectIdSchema.safeParse(id).success) notFound();

  const booking = await getBookingSummary(id);
  if (!booking) notFound();
  if (!booking.canPay) redirect(`/client/bookings/${id}`);

  return <BookingPaymentView booking={booking} rejected={payment === "rejected"} />;
}
