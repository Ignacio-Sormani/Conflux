import { notFound } from "next/navigation";
import { EventDetailHeader } from "@/components/events/event-detail-header";
import { MailingForm } from "@/components/events/mailing-form";
import { getEventHeader } from "@/lib/data/events";
import { getInvitationOptions } from "@/lib/data/mailings";
import { objectIdSchema } from "@/lib/validations";

export default async function SendInvitationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const [event, options] = await Promise.all([getEventHeader(id), getInvitationOptions(id)]);
  if (!event || !options) notFound();

  return (
    <div className="space-y-5">
      <EventDetailHeader event={event} activeTab="guests" />
      <MailingForm
        eventId={id}
        isInvitation
        groups={[
          { kind: "INVITATION", label: "Invitados sin invitación", count: options.notSent },
          { kind: "RESEND", label: "Reenviar a los pendientes de respuesta", count: options.pending },
        ]}
        templates={options.templates}
      />
    </div>
  );
}
