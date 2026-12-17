import { notFound } from "next/navigation";
import { BookingConfirmedView } from "@/components/bookings/booking-confirmed-view";
import { getBookingConfirmation } from "@/lib/data/bookings";
import { objectIdSchema } from "@/lib/validations";

// CU-002-003: the payment ends here.
export default async function BookingConfirmedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const booking = await getBookingConfirmation(id);
  if (!booking) notFound();

  return <BookingConfirmedView booking={booking} />;
}
