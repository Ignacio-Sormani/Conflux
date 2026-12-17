import { notFound } from "next/navigation";
import { EventForm } from "@/components/events/event-form";
import { getEventForm } from "@/lib/data/events";
import { objectIdSchema } from "@/lib/validations";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const event = await getEventForm(id);
  if (!event) notFound();

  return <EventForm event={event} />;
}
