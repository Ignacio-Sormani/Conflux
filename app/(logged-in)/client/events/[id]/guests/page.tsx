import { notFound } from "next/navigation";
import { z as zod } from "zod";
import { EventDetailHeader } from "@/components/events/event-detail-header";
import { FULL_HEIGHT_PAGE } from "@/components/work-screen/full-height";
import { GuestsView } from "@/components/events/guests-view";
import { ResultToast } from "@/components/work-screen/result-toast";
import { getEventHeader } from "@/lib/data/events";
import { getGuestList } from "@/lib/data/guests";
import { objectIdSchema } from "@/lib/validations";

const SAVED_MESSAGES: Record<string, string> = {
  created: "Invitado agregado",
  modified: "Cambios guardados",
};

const paramsSchema = zod.object({
  status: zod.enum(["CONFIRMED", "PENDING", "DECLINED", "NOT_SENT"]).optional().catch(undefined),
  text: zod.string().trim().max(100).optional().catch(undefined),
  saved: zod.string().optional().catch(undefined),
});

export default async function EventGuestsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();
  const { status, text, saved } = paramsSchema.parse(await searchParams);

  const [event, list] = await Promise.all([getEventHeader(id), getGuestList(id, status, text || undefined)]);
  if (!event || !list) notFound();

  return (
    <div className={`mx-auto w-full max-w-6xl ${FULL_HEIGHT_PAGE}`}>
      <ResultToast message={saved ? SAVED_MESSAGES[saved] : undefined} />
      <EventDetailHeader event={event} activeTab="guests" />
      <GuestsView eventId={id} list={list} filter={status} text={text} />
    </div>
  );
}
