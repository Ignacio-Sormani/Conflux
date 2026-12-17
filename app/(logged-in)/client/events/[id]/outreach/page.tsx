import { notFound } from "next/navigation";
import { EventDetailHeader } from "@/components/events/event-detail-header";
import { FULL_HEIGHT_PAGE } from "@/components/work-screen/full-height";
import { OutreachStatusView } from "@/components/events/outreach-status-view";
import { getEventHeader, getOutreachStatus } from "@/lib/data/events";
import { objectIdSchema } from "@/lib/validations";

// CU-003-008: the client chose the "Convocatoria" tab of the event.
export default async function EventOutreachPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const [event, status] = await Promise.all([getEventHeader(id), getOutreachStatus(id)]);
  if (!event || !status) notFound();

  return (
    <div className={`mx-auto w-full max-w-6xl ${FULL_HEIGHT_PAGE}`}>
      <EventDetailHeader event={event} activeTab="outreach" />
      <OutreachStatusView status={status} />
    </div>
  );
}
