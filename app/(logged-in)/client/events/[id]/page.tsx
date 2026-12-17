import { notFound } from "next/navigation";
import { EventDetailHeader } from "@/components/events/event-detail-header";
import { EventSummaryView } from "@/components/events/event-summary-view";
import { getEventHeader, getEventSummary } from "@/lib/data/events";
import { objectIdSchema } from "@/lib/validations";

// The client chose "Ver detalle" in Mis Eventos.
export default async function EventSummaryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const [event, summary] = await Promise.all([getEventHeader(id), getEventSummary(id)]);
  if (!event || !summary) notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <EventDetailHeader event={event} activeTab="summary" />
      <EventSummaryView event={summary} />
    </div>
  );
}
