import { notFound } from "next/navigation";
import { ReceivedBookingDetailView } from "@/components/received-bookings/received-booking-detail-view";
import { getReceivedBookingDetail } from "@/lib/data/received-bookings";
import { objectIdSchema } from "@/lib/validations";

export default async function AdminBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const booking = await getReceivedBookingDetail(id);
  if (!booking) notFound();

  return <ReceivedBookingDetailView booking={booking} />;
}
