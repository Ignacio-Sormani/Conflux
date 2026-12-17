import type { Metadata } from "next";
import { EventPageView } from "@/components/events/event-page-view";
import { getEventPage } from "@/lib/data/event-page";

// The page of each guest is personal: it is not indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function EventPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const { code } = await searchParams;
  const codeValue = typeof code === "string" ? code : undefined;
  const page = await getEventPage(id, codeValue);

  return <EventPageView eventId={id} code={codeValue ?? ""} page={page} />;
}
