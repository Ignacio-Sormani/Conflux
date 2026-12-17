import { notFound } from "next/navigation";
import { EventDetailHeader } from "@/components/events/event-detail-header";
import { GuestForm } from "@/components/events/guest-form";
import { getEventHeader } from "@/lib/data/events";
import { getGuest } from "@/lib/data/guests";
import { objectIdSchema } from "@/lib/validations";

export default async function EditGuestPage({ params }: { params: Promise<{ id: string; guestId: string }> }) {
  const { id, guestId } = await params;
  if (!objectIdSchema.safeParse(id).success || !objectIdSchema.safeParse(guestId).success) notFound();

  const [event, guest] = await Promise.all([getEventHeader(id), getGuest(id, guestId)]);
  if (!event || !guest) notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <EventDetailHeader event={event} activeTab="guests" />
      <GuestForm eventId={id} guest={guest} />
    </div>
  );
}
