import { EventsView } from "@/components/events/events-view";
import { ResultToast } from "@/components/work-screen/result-toast";
import { getClientEvents } from "@/lib/data/events";

const SAVED_MESSAGES: Record<string, string> = {
  created: "Evento creado",
  modified: "Cambios guardados",
};

export default async function ClientEventsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { saved } = await searchParams;
  const { events, canManage } = await getClientEvents();

  return (
    <>
      <ResultToast message={typeof saved === "string" ? SAVED_MESSAGES[saved] : undefined} />
      <EventsView events={events} canManage={canManage} />
    </>
  );
}
