import { notFound } from "next/navigation";
import { EventDetailHeader } from "@/components/events/event-detail-header";
import { FULL_HEIGHT_PAGE } from "@/components/work-screen/full-height";
import { MailingForm, type MailingGroup } from "@/components/events/mailing-form";
import { getEventHeader } from "@/lib/data/events";
import { getCommunicationOptions } from "@/lib/data/mailings";
import { objectIdSchema } from "@/lib/validations";

export default async function SendCommunicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const [event, options] = await Promise.all([getEventHeader(id), getCommunicationOptions(id)]);
  if (!event || !options) notFound();

  const groups: MailingGroup[] = [
    ...(options.closed
      ? []
      : [{ kind: "REMINDER" as const, label: "Recordatorio a los pendientes de respuesta", count: options.pending }]),
    { kind: "UPDATE", label: "Novedad a los confirmados", count: options.confirmed },
  ];

  return (
    <div className={`mx-auto w-full max-w-6xl ${FULL_HEIGHT_PAGE}`}>
      <EventDetailHeader event={event} activeTab="guests" />
      <MailingForm eventId={id} isInvitation={false} groups={groups} templates={options.templates} />
    </div>
  );
}
