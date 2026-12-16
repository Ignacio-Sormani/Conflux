import { notFound, redirect } from "next/navigation";
import { RatingForm } from "@/components/bookings/rating-form";
import { getBookingDetail } from "@/lib/data/bookings";
import { objectIdSchema } from "@/lib/validations";

// CU-002-006: the client chose "Calificar" on a completed booking.
export default async function RateBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const booking = await getBookingDetail(id);
  if (!booking) notFound();
  if (!booking.canRate) redirect(`/client/bookings/${id}`);

  return <RatingForm booking={booking} />;
}
