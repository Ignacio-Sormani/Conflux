import { notFound } from "next/navigation";
import { LinkBookingView } from "@/components/events/link-booking-view";
import { getLinkingData } from "@/lib/data/events";
import { objectIdSchema } from "@/lib/validations";

// CU-002-009: the client chose "Vincular evento" on a confirmed booking.
export default async function LinkEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const data = await getLinkingData(id);
  if (!data) notFound();

  return <LinkBookingView data={data} />;
}
