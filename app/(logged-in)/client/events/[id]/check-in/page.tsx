import { notFound } from "next/navigation";
import { CheckInView } from "@/components/events/check-in-view";
import { EventDetailHeader } from "@/components/events/event-detail-header";
import { FULL_HEIGHT_PAGE } from "@/components/work-screen/full-height";
import { getCheckInPanel } from "@/lib/data/check-in";
import { getEventHeader } from "@/lib/data/events";
import { objectIdSchema } from "@/lib/validations";

// CU-003-009: the client chose the "Acreditación" tab of a confirmed event.
export default async function EventCheckInPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const [event, panel] = await Promise.all([getEventHeader(id), getCheckInPanel(id)]);
  if (!event || !panel) notFound();

  return (
    <div className={`mx-auto w-full max-w-6xl ${FULL_HEIGHT_PAGE}`}>
      <EventDetailHeader event={event} activeTab="check-in" />
      <CheckInView panel={panel} />
    </div>
  );
}
