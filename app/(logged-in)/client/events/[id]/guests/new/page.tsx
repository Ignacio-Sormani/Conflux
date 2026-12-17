import { notFound } from "next/navigation";
import { EventDetailHeader } from "@/components/events/event-detail-header";
import { GuestForm } from "@/components/events/guest-form";
import { getEventHeader } from "@/lib/data/events";
import { canAddGuests } from "@/lib/data/guests";
import { objectIdSchema } from "@/lib/validations";

export default async function NewGuestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const [event, canAdd] = await Promise.all([getEventHeader(id), canAddGuests(id)]);
  if (!event || !canAdd) notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <EventDetailHeader event={event} activeTab="guests" />
      <GuestForm eventId={id} />
    </div>
  );
}
